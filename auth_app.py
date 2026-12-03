"""SpotiTrac API: accounts (JWT) and the music journal. The React app in spotitrac/ talks to this."""
import datetime
import functools
import logging
import os
import re
import secrets

import jwt
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_sqlalchemy import SQLAlchemy
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

# Settings and keys come from the environment; a .env file next to this one (git-ignored) fills
# in anything not already set. See .env.example.
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"), override=False)

app = Flask(__name__)
log = logging.getLogger("spotitrac")
DEBUG = os.environ.get("FLASK_DEBUG") == "1"

# Behind a reverse proxy (nginx, Render, Heroku...) every request comes from the proxy's IP, which
# would put all users in one rate-limit bucket. Set TRUSTED_PROXIES to the number of proxies in front
# of the app so the client IP is read from X-Forwarded-For. Leave it unset when nothing is in front,
# or anyone could pick their own IP by sending that header.
TRUSTED_PROXIES = int(os.environ.get("TRUSTED_PROXIES", "0"))
if TRUSTED_PROXIES:
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=TRUSTED_PROXIES, x_proto=TRUSTED_PROXIES)

FRONTEND_ORIGINS = os.environ.get(
    "SPOTITRAC_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",")

# flask-cors answers preflight requests and adds the CORS headers. (A second, hand-written
# after_request hook used to add them again, which can send two Allow-Origin values.)
CORS(
    app,
    resources={r"/*": {"origins": FRONTEND_ORIGINS}},
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Requested-With"],
    supports_credentials=True,  # the session cookie
)

app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///music_app.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
# Requests bigger than this are refused with 413 before they are read (the largest real body is a
# 2000-character journal entry).
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

# The key signs every session token: anyone who knows it can log in as any user. There is no
# fallback outside debug mode, so a server never starts with a key that is published in this repo.
SECRET_KEY = os.environ.get("SECRET_KEY", "")
if not SECRET_KEY:
    if not DEBUG:
        raise RuntimeError(
            "SECRET_KEY is not set. Generate one with:  python -c \"import secrets; print(secrets.token_hex(32))\""
        )
    SECRET_KEY = secrets.token_hex(32)
    log.warning("SECRET_KEY is not set: using a random key, so sessions end when the server restarts.")
elif len(SECRET_KEY) < 32:
    raise RuntimeError("SECRET_KEY is too short: use at least 32 random characters.")
app.config["SECRET_KEY"] = SECRET_KEY

db = SQLAlchemy(app)

# Rate limits are per client IP. The counts live in memory, which is right for a single process;
# with several workers or servers set RATELIMIT_STORAGE_URI (e.g. redis://localhost:6379) so they
# share one count. RATELIMIT_ENABLED=0 turns them off (the end-to-end tests do).
app.config["RATELIMIT_ENABLED"] = os.environ.get("RATELIMIT_ENABLED", "1") != "0"
limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["300 per minute"],
    storage_uri=os.environ.get("RATELIMIT_STORAGE_URI", "memory://"),
    headers_enabled=True,
)
# The session token lives in an HttpOnly cookie: page scripts cannot read it, so a script injected
# into the page (XSS) cannot steal it. Secure is set whenever the request came over HTTPS (behind
# a proxy that needs TRUSTED_PROXIES), or always with SESSION_COOKIE_SECURE=1.
SESSION_COOKIE = "spotitrac_session"
COOKIE_SECURE = os.environ.get("SESSION_COOKIE_SECURE") == "1"
# Browsers attach cookies to requests other sites make, so every request that changes something
# must carry this header. A page on another site cannot add a custom header without a CORS
# preflight, and the preflight only allows SPOTITRAC_ORIGINS.
CSRF_HEADER = "X-Requested-With"
CSRF_VALUE = "SpotiTrac"
UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

LOGIN_LIMIT = "10 per minute;50 per hour"
REGISTER_LIMIT = "5 per minute;20 per hour"
WRITE_LIMIT = "60 per minute"

MIN_PASSWORD = 8
# Longer passwords are refused: hashing a megabyte-long password on every login attempt is a cheap
# way to tie up the server.
MAX_PASSWORD = 128
MAX_ENTRY = 2000
TOKEN_DAYS = 30
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,32}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SPOTIFY_ID_RE = re.compile(r"^[A-Za-z0-9_.-]{1,120}$")


@app.errorhandler(429)
def too_many_requests(_error):
    return jsonify({"message": "Too many attempts. Please wait a minute and try again."}), 429


@app.errorhandler(413)
def too_large(_error):
    return jsonify({"message": "That request is too large."}), 413


@app.before_request
def require_csrf_header():
    if request.method in UNSAFE_METHODS and request.headers.get(CSRF_HEADER) != CSRF_VALUE:
        return jsonify({"message": "Request blocked: missing X-Requested-With header."}), 403
    return None


@app.after_request
def security_headers(response):
    # The API only ever returns JSON: tell browsers never to render it as a page, frame it, or guess
    # another content type for it.
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    response.headers.setdefault("Cache-Control", "no-store")
    if request.is_secure:
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
    return response


def utcnow():
    """Naive UTC, which is how the existing rows are stored."""
    return datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)


def iso_utc(value):
    """ISO 8601 with a Z, so browsers do not read the time as local."""
    return value.replace(microsecond=0).isoformat() + "Z" if value else None


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=False)
    spotify_id = db.Column(db.String(120), unique=True, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)

    journal_entries = db.relationship("JournalEntry", backref="user", lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "spotify_id": self.spotify_id,
            "created_at": iso_utc(self.created_at),
        }


class JournalEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    track_id = db.Column(db.String(120), nullable=False)
    playlist_id = db.Column(db.String(120), nullable=False)
    track_name = db.Column(db.String(200), nullable=True)
    track_image = db.Column(db.String(500), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "text": self.text,
            "timestamp": iso_utc(self.timestamp),
            "user_id": self.user_id,
            "track_id": self.track_id,
            "playlist_id": self.playlist_id,
            "track_name": self.track_name,
            "track_image": self.track_image,
        }


def make_token(user):
    token = jwt.encode(
        {"user_id": user.id, "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=TOKEN_DAYS)},
        app.config["SECRET_KEY"],
        algorithm="HS256",
    )
    return token.decode("utf-8") if isinstance(token, bytes) else token


def with_session(response, user):
    """Attach a fresh session cookie for `user` to `response`."""
    response.set_cookie(
        SESSION_COOKIE,
        make_token(user),
        max_age=TOKEN_DAYS * 24 * 3600,
        httponly=True,
        secure=COOKIE_SECURE or request.is_secure,
        samesite="Lax",
        path="/",
    )
    return response


def server_error(message="Something went wrong. Please try again."):
    # Log the details here; never send exception text to the browser.
    log.exception(message)
    db.session.rollback()
    return jsonify({"message": message}), 500


def token_required(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = request.cookies.get(SESSION_COOKIE)
        if not token:
            return jsonify({"message": "Authentication required"}), 401
        try:
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Your session expired. Please log in again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid session. Please log in again."}), 401
        current_user = db.session.get(User, data.get("user_id"))
        if not current_user:
            return jsonify({"message": "User not found"}), 401
        return f(current_user, *args, **kwargs)

    return decorated


def normalize_email(value):
    return str(value or "").strip().lower()


def https_url_or_none(value, limit=500):
    """Only https URLs are kept (the app shows them as images); anything else is dropped."""
    value = str(value or "").strip()
    return value if value.startswith("https://") and len(value) <= limit else None


# A real hash to check against when the email is unknown, so a failed login takes as long for a
# missing account as for a wrong password and the timing does not reveal who has an account.
_DUMMY_HASH = generate_password_hash(secrets.token_hex(16))


# ---------- Accounts ----------

@app.route("/auth/register", methods=["POST"])
@limiter.limit(REGISTER_LIMIT)
def register():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username") or "").strip()
    email = normalize_email(data.get("email"))
    password = data.get("password") or ""
    if not isinstance(password, str):
        return jsonify({"message": "Invalid password."}), 400
    for field, value in (("username", username), ("email", email), ("password", password)):
        if not value:
            return jsonify({"message": f"Missing required field: {field}"}), 400
    if not USERNAME_RE.match(username):
        return jsonify({"message": "Usernames are 3–32 letters, numbers, dots, dashes or underscores."}), 400
    if len(email) > 120 or not EMAIL_RE.match(email):
        return jsonify({"message": "Enter a valid email address."}), 400
    if len(password) < MIN_PASSWORD:
        return jsonify({"message": f"Passwords need at least {MIN_PASSWORD} characters."}), 400
    if len(password) > MAX_PASSWORD:
        return jsonify({"message": f"Passwords can be up to {MAX_PASSWORD} characters."}), 400
    if User.query.filter(db.func.lower(User.email) == email).first():
        return jsonify({"message": "Email already registered"}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({"message": "Username already taken"}), 400
    try:
        user = User(username=username, email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        return with_session(jsonify({"user": user.to_dict()}), user), 201
    except Exception:
        return server_error("Could not create the account.")


@app.route("/auth/login", methods=["POST"])
@limiter.limit(LOGIN_LIMIT)
def login():
    data = request.get_json(silent=True) or {}
    email = normalize_email(data.get("email"))
    password = data.get("password") or ""
    if not email or not password or not isinstance(password, str):
        return jsonify({"message": "Enter your email and password."}), 400
    if len(password) > MAX_PASSWORD:
        return jsonify({"message": "Invalid email or password"}), 401
    # Accounts made before emails were normalized may have capitals in them.
    user = User.query.filter(db.func.lower(User.email) == email).first()
    if not user:
        check_password_hash(_DUMMY_HASH, password)
        return jsonify({"message": "Invalid email or password"}), 401
    if not user.check_password(password):
        return jsonify({"message": "Invalid email or password"}), 401
    return with_session(jsonify({"user": user.to_dict()}), user), 200


@app.route("/auth/logout", methods=["POST"])
def logout():
    response = jsonify({"message": "Logged out"})
    response.delete_cookie(SESSION_COOKIE, path="/", httponly=True, samesite="Lax",
                           secure=COOKIE_SECURE or request.is_secure)
    return response


@app.route("/auth/user", methods=["GET"])
@token_required
def get_user(current_user):
    return jsonify(current_user.to_dict()), 200


@app.route("/auth/link-spotify", methods=["POST"])
@limiter.limit(WRITE_LIMIT)
@token_required
def link_spotify(current_user):
    data = request.get_json(silent=True) or {}
    spotify_id = str(data.get("spotify_id") or "").strip()
    if not spotify_id:
        return jsonify({"message": "No Spotify ID provided"}), 400
    if not SPOTIFY_ID_RE.match(spotify_id):
        return jsonify({"message": "Invalid Spotify ID"}), 400
    other = User.query.filter_by(spotify_id=spotify_id).first()
    if other and other.id != current_user.id:
        return jsonify({"message": "That Spotify account is linked to another SpotiTrac account."}), 409
    try:
        current_user.spotify_id = spotify_id
        db.session.commit()
        return jsonify({"message": "Spotify account linked successfully", "spotify_id": spotify_id}), 200
    except Exception:
        return server_error("Could not link the Spotify account.")


# ---------- Journal ----------

@app.route("/journal/entry", methods=["POST"])
@limiter.limit(WRITE_LIMIT)
@token_required
def create_journal_entry(current_user):
    data = request.get_json(silent=True) or {}
    text = str(data.get("text") or "").strip()
    track_id = str(data.get("track_id") or "").strip()
    playlist_id = str(data.get("playlist_id") or "").strip()
    if not text:
        return jsonify({"message": "Write something first."}), 400
    if len(text) > MAX_ENTRY:
        return jsonify({"message": f"Entries can be up to {MAX_ENTRY} characters."}), 400
    if not track_id or not playlist_id:
        return jsonify({"message": "Missing track_id or playlist_id"}), 400
    try:
        entry = JournalEntry(
            text=text,
            user_id=current_user.id,
            track_id=track_id[:120],
            playlist_id=playlist_id[:120],
            track_name=(data.get("track_name") or None) and str(data["track_name"])[:200],
            track_image=https_url_or_none(data.get("track_image")),
        )
        db.session.add(entry)
        db.session.commit()
        return jsonify({"message": "Journal entry created", "entry": entry.to_dict()}), 201
    except Exception:
        return server_error("Could not save the entry.")


def entries_query(user):
    # Oldest first: entries read like stops along a line.
    return JournalEntry.query.filter_by(user_id=user.id).order_by(JournalEntry.timestamp.asc(), JournalEntry.id.asc())


@app.route("/journal/entries/<track_id>", methods=["GET"])
@token_required
def get_journal_entries_by_track(current_user, track_id):
    entries = entries_query(current_user).filter_by(track_id=track_id).all()
    return jsonify({"entries": [e.to_dict() for e in entries]}), 200


@app.route("/journal/entries", methods=["GET"])
@token_required
def get_journal_entries_for_tracks(current_user):
    """Entries for many tracks at once: ?track_ids=a,b,c (a playlist page makes one request)."""
    ids = [t[:120] for t in request.args.get("track_ids", "").split(",") if t][:500]
    if not ids:
        return jsonify({"entries": []}), 200
    entries = entries_query(current_user).filter(JournalEntry.track_id.in_(ids)).all()
    return jsonify({"entries": [e.to_dict() for e in entries]}), 200


def top_tracks_for(user, limit):
    rows = (
        db.session.query(JournalEntry.track_id, db.func.count(JournalEntry.id).label("count"))
        .filter_by(user_id=user.id)
        .group_by(JournalEntry.track_id)
        .order_by(db.func.count(JournalEntry.id).desc(), db.func.max(JournalEntry.timestamp).desc())
        .limit(limit)
        .all()
    )
    top = []
    for track_id, count in rows:
        latest = (
            JournalEntry.query.filter_by(user_id=user.id, track_id=track_id)
            .order_by(JournalEntry.timestamp.desc())
            .first()
        )
        top.append({
            "track_id": track_id,
            "count": count,
            "track_name": latest.track_name if latest else None,
            "track_image": latest.track_image if latest else None,
            "playlist_id": latest.playlist_id if latest else None,
        })
    return top


def day_streak(timestamps, today=None):
    """Days in a row with an entry, ending today (or yesterday, so the streak holds until midnight)."""
    days = {t.date() for t in timestamps if t}
    day = today or utcnow().date()
    if day not in days:
        day -= datetime.timedelta(days=1)
    streak = 0
    while day in days:
        streak += 1
        day -= datetime.timedelta(days=1)
    return streak


@app.route("/journal/top-tracks", methods=["GET"])
@token_required
def get_top_journaled_tracks(current_user):
    return jsonify({"top_tracks": top_tracks_for(current_user, 5)}), 200


@app.route("/journal/summary", methods=["GET"])
@token_required
def get_journal_summary(current_user):
    """Everything the home, profile and rider card show, in one request."""
    base = JournalEntry.query.filter_by(user_id=current_user.id)
    by_playlist = dict(
        db.session.query(JournalEntry.playlist_id, db.func.count(JournalEntry.id))
        .filter_by(user_id=current_user.id)
        .group_by(JournalEntry.playlist_id)
        .all()
    )
    recent = base.order_by(JournalEntry.timestamp.desc(), JournalEntry.id.desc()).limit(5).all()
    since = utcnow() - datetime.timedelta(days=400)
    stamps = [row[0] for row in base.filter(JournalEntry.timestamp >= since).with_entities(JournalEntry.timestamp)]
    return jsonify({
        "total_entries": base.count(),
        "songs_journaled": base.with_entities(JournalEntry.track_id).distinct().count(),
        "by_playlist": by_playlist,
        "top_tracks": top_tracks_for(current_user, 3),
        "recent": [e.to_dict() for e in recent],
        "streak": day_streak(stamps),
    }), 200


# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Service is running"}), 200

# Dev test account. Created only when SPOTITRAC_DEV_ACCOUNT=1 (the default when FLASK_DEBUG=1),
# so a deployed server never ships a known password. Override the values with the env vars below.
DEV_ACCOUNT = {
    "username": os.environ.get("SPOTITRAC_DEV_USERNAME", "trackrider"),
    "email": os.environ.get("SPOTITRAC_DEV_EMAIL", "dev@spotitrac.local"),
    "password": os.environ.get("SPOTITRAC_DEV_PASSWORD", "metrocard123"),
}


def dev_account_enabled():
    default = "1" if DEBUG else "0"
    return os.environ.get("SPOTITRAC_DEV_ACCOUNT", default) == "1"


def ensure_dev_account():
    """Create the dev test account if it is missing. Safe to call on every start."""
    user = User.query.filter_by(email=DEV_ACCOUNT["email"]).first()
    if user:
        return user
    if User.query.filter_by(username=DEV_ACCOUNT["username"]).first():
        print(f"Dev test account skipped: username {DEV_ACCOUNT['username']!r} is taken.")
        return None
    user = User(username=DEV_ACCOUNT["username"], email=DEV_ACCOUNT["email"])
    user.set_password(DEV_ACCOUNT["password"])
    db.session.add(user)
    db.session.commit()
    print(f"Dev test account: email={DEV_ACCOUNT['email']} password={DEV_ACCOUNT['password']}")
    return user


# Create database tables
def initialize_db():
    with app.app_context():
        db.create_all()
        if dev_account_enabled():
            ensure_dev_account()

if __name__ == '__main__':
    initialize_db()
    port = int(os.environ.get('PORT', 5000))
    # The Werkzeug debugger runs code from the browser: only ever bind it to this machine.
    app.run(host='127.0.0.1' if DEBUG else '0.0.0.0', port=port, debug=DEBUG)
