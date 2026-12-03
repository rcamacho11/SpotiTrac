"""Unit tests for the Flask API the React app talks to (auth_app.py).

Run from the repo root:  .venv/bin/pytest -q
"""
import datetime
import os

os.environ["DATABASE_URL"] = "sqlite://"  # in-memory, before the app is imported
os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-for-hs256"

import pytest  # noqa: E402

import auth_app  # noqa: E402
from auth_app import JournalEntry, app, db  # noqa: E402

ORIGIN = "http://localhost:3000"


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    auth_app.limiter.enabled = False  # turned on only by the rate-limit tests
    with app.app_context():
        db.drop_all()
        db.create_all()
    # No cookie jar: each test passes the session cookie of the user it acts as, so one client can
    # act as several users. Every request carries the CSRF header the app sends.
    with app.test_client(use_cookies=False) as c:
        c.environ_base["HTTP_X_REQUESTED_WITH"] = auth_app.CSRF_VALUE
        yield c


def register(client, username="rider", email="rider@example.com", password="metrocard1"):
    return client.post("/auth/register", json={"username": username, "email": email, "password": password})


def session_cookie(response):
    for header in response.headers.getlist("Set-Cookie"):
        if header.startswith(auth_app.SESSION_COOKIE + "="):
            return header
    return None


def cookie_headers(token):
    return {"Cookie": f"{auth_app.SESSION_COOKIE}={token}"}


def auth(client, **kw):
    header = session_cookie(register(client, **kw))
    return cookie_headers(header.split(";")[0].split("=", 1)[1])


def post_entry(client, headers, text="Great song", track="t1", playlist="p1", name="Song"):
    return client.post(
        "/journal/entry",
        json={"text": text, "track_id": track, "playlist_id": playlist, "track_name": name},
        headers=headers,
    )


# ---------- auth ----------

def test_register_and_login(client):
    r = register(client)
    assert r.status_code == 201
    assert r.get_json()["user"]["username"] == "rider"
    r = client.post("/auth/login", json={"email": "rider@example.com", "password": "metrocard1"})
    assert r.status_code == 200
    assert session_cookie(r)


def test_login_email_is_case_insensitive(client):
    register(client, email="Rider@Example.com")
    r = client.post("/auth/login", json={"email": "rider@example.com ", "password": "metrocard1"})
    assert r.status_code == 200


def test_register_rejects_duplicate_email_in_any_case(client):
    register(client, email="rider@example.com")
    r = register(client, username="other", email="RIDER@example.com")
    assert r.status_code == 400


def test_register_requires_8_character_password(client):
    r = register(client, password="short")
    assert r.status_code == 400
    assert "8" in r.get_json()["message"]


def test_wrong_password_is_401(client):
    register(client)
    r = client.post("/auth/login", json={"email": "rider@example.com", "password": "nope-nope"})
    assert r.status_code == 401


def test_protected_route_needs_token(client):
    assert client.get("/auth/user").status_code == 401
    r = client.get("/auth/user", headers=cookie_headers("not-a-jwt"))
    assert r.status_code == 401
    # The error must not echo internals back to the caller.
    assert "Traceback" not in r.get_data(as_text=True)


def test_current_user_includes_created_at(client):
    r = client.get("/auth/user", headers=auth(client))
    body = r.get_json()
    assert body["username"] == "rider"
    assert body["created_at"].endswith("Z")


# ---------- journal ----------

def test_create_and_list_entries(client):
    h = auth(client)
    r = post_entry(client, h)
    assert r.status_code == 201
    r = client.get("/journal/entries/t1", headers=h)
    assert [e["text"] for e in r.get_json()["entries"]] == ["Great song"]


def test_blank_entry_is_rejected(client):
    r = post_entry(client, auth(client), text="   ")
    assert r.status_code == 400


def test_entry_timestamps_are_utc(client):
    h = auth(client)
    entry = post_entry(client, h).get_json()["entry"]
    # Without a zone, browsers read the time as local and every entry is off by the UTC offset.
    assert entry["timestamp"].endswith("Z")
    parsed = datetime.datetime.fromisoformat(entry["timestamp"].replace("Z", "+00:00"))
    assert abs(datetime.datetime.now(datetime.timezone.utc) - parsed) < datetime.timedelta(minutes=1)


def test_entries_for_many_tracks_in_one_request(client):
    h = auth(client)
    post_entry(client, h, track="a", text="one")
    post_entry(client, h, track="b", text="two")
    post_entry(client, h, track="c", text="three")
    r = client.get("/journal/entries?track_ids=a,b", headers=h)
    assert r.status_code == 200
    assert sorted(e["text"] for e in r.get_json()["entries"]) == ["one", "two"]


def test_entries_are_private_to_their_owner(client):
    alice = auth(client, username="alice", email="alice@example.com")
    bob = auth(client, username="bob", email="bob@example.com")
    post_entry(client, alice, track="shared")
    assert client.get("/journal/entries/shared", headers=bob).get_json()["entries"] == []
    assert client.get("/journal/entries?track_ids=shared", headers=bob).get_json()["entries"] == []


def test_summary(client):
    h = auth(client)
    post_entry(client, h, track="a", playlist="p1", name="A")
    post_entry(client, h, track="a", playlist="p1", name="A")
    post_entry(client, h, track="b", playlist="p2", name="B")
    s = client.get("/journal/summary", headers=h).get_json()
    assert s["total_entries"] == 3
    assert s["songs_journaled"] == 2
    assert s["by_playlist"] == {"p1": 2, "p2": 1}
    assert s["top_tracks"][0]["track_id"] == "a"
    assert s["top_tracks"][0]["count"] == 2
    assert s["top_tracks"][0]["track_name"] == "A"
    assert len(s["recent"]) == 3
    assert s["streak"] == 1


def test_streak_counts_consecutive_days(client):
    h = auth(client)
    with app.app_context():
        user_id = auth_app.User.query.first().id
        today = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
        for days_ago in (0, 1, 2, 4):
            db.session.add(JournalEntry(text="x", user_id=user_id, track_id="t", playlist_id="p",
                                        timestamp=today - datetime.timedelta(days=days_ago)))
        db.session.commit()
    assert client.get("/journal/summary", headers=h).get_json()["streak"] == 3


# ---------- CORS ----------

def test_cors_preflight_has_one_allow_origin(client):
    r = client.options(
        "/journal/entry",
        headers={"Origin": ORIGIN, "Access-Control-Request-Method": "POST",
                 "Access-Control-Request-Headers": "Content-Type, X-Requested-With"},
    )
    assert r.status_code in (200, 204)
    # Two values here and browsers reject the response.
    assert r.headers.getlist("Access-Control-Allow-Origin") == [ORIGIN]
    assert r.headers["Access-Control-Allow-Credentials"] == "true"


def test_cors_simple_request_has_one_allow_origin(client):
    r = client.get("/health", headers={"Origin": ORIGIN})
    assert r.headers.getlist("Access-Control-Allow-Origin") == [ORIGIN]


def test_cors_rejects_unknown_origin(client):
    r = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "Access-Control-Allow-Origin" not in r.headers


# ---------- dev account ----------

def test_dev_account_is_off_by_default(monkeypatch):
    monkeypatch.delenv("FLASK_DEBUG", raising=False)
    monkeypatch.delenv("SPOTITRAC_DEV_ACCOUNT", raising=False)
    assert auth_app.dev_account_enabled() is False


def test_dev_account_can_log_in(client, monkeypatch):
    with app.app_context():
        auth_app.ensure_dev_account()
        auth_app.ensure_dev_account()  # idempotent
        assert auth_app.User.query.count() == 1
    r = client.post("/auth/login", json={"email": auth_app.DEV_ACCOUNT["email"],
                                         "password": auth_app.DEV_ACCOUNT["password"]})
    assert r.status_code == 200


# ---------- security ----------

@pytest.fixture()
def limited(client):
    auth_app.limiter.enabled = True
    auth_app.limiter.reset()
    yield client
    auth_app.limiter.enabled = False
    auth_app.limiter.reset()


def test_login_is_rate_limited_per_ip(limited):
    register(limited)
    codes = [
        limited.post("/auth/login", json={"email": "rider@example.com", "password": "wrong-password"}).status_code
        for _ in range(11)
    ]
    assert codes[:10] == [401] * 10
    assert codes[10] == 429
    assert "Too many" in limited.post("/auth/login", json={"email": "x@y.z", "password": "p"}).get_json()["message"]
    # Another IP is counted on its own.
    r = limited.post(
        "/auth/login",
        json={"email": "rider@example.com", "password": "metrocard1"},
        environ_base={"REMOTE_ADDR": "10.0.0.2"},
    )
    assert r.status_code == 200


def test_register_is_rate_limited(limited):
    codes = [register(limited, username=f"rider{i}", email=f"r{i}@example.com").status_code for i in range(6)]
    assert codes == [201] * 5 + [429]


def test_passwords_are_salted_hashes(client):
    register(client, username="a1x", email="a@example.com", password="same-password")
    register(client, username="b1x", email="b@example.com", password="same-password")
    with app.app_context():
        hashes = [u.password_hash for u in auth_app.User.query.order_by(auth_app.User.id)]
    assert all("same-password" not in h for h in hashes)
    assert all(h.startswith(("scrypt:", "pbkdf2:")) for h in hashes)
    assert hashes[0] != hashes[1]  # a different salt per user


def test_password_length_limits(client):
    assert register(client, password="short").status_code == 400
    assert register(client, password="x" * 129).status_code == 400
    r = client.post("/auth/login", json={"email": "rider@example.com", "password": "x" * 10_000})
    assert r.status_code == 401


def test_register_validates_username_and_email(client):
    assert register(client, username="<script>").status_code == 400
    assert register(client, username="ab").status_code == 400
    assert register(client, email="not-an-email").status_code == 400
    assert register(client, password=["not", "a", "string"]).status_code == 400


def test_sql_injection_is_treated_as_data(client):
    register(client)
    for email in ("' OR '1'='1", "rider@example.com' --", "rider@example.com\" OR 1=1 --"):
        r = client.post("/auth/login", json={"email": email, "password": "anything' OR '1'='1"})
        assert r.status_code == 401
    headers = auth(client, username="alice", email="alice@example.com")
    post_entry(client, headers, track="t1")
    r = client.get("/journal/entries/t1' OR '1'='1", headers=headers)
    assert r.get_json()["entries"] == []
    r = client.get("/journal/entries?track_ids=t1') OR 1=1 --", headers=headers)
    assert r.get_json()["entries"] == []


def test_forged_and_unsigned_tokens_are_refused(client):
    import jwt
    register(client)
    forged = jwt.encode({"user_id": 1}, "dev-secret-key-change-in-production", algorithm="HS256")
    unsigned = jwt.encode({"user_id": 1}, None, algorithm="none")
    for token in (forged, unsigned):
        assert client.get("/auth/user", headers=cookie_headers(token)).status_code == 401


def test_security_headers(client):
    r = client.get("/health")
    assert r.headers["X-Content-Type-Options"] == "nosniff"
    assert r.headers["X-Frame-Options"] == "DENY"
    assert "default-src 'none'" in r.headers["Content-Security-Policy"]


def test_cors_refuses_other_origins(client):
    r = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "Access-Control-Allow-Origin" not in r.headers
    r = client.get("/health", headers={"Origin": ORIGIN})
    assert r.headers["Access-Control-Allow-Origin"] == ORIGIN


def test_large_bodies_are_refused(client):
    r = client.post("/auth/login", data="x" * (65 * 1024), content_type="application/json")
    assert r.status_code == 413


def test_only_https_track_images_are_kept(client):
    headers = auth(client)
    for url, kept in (("javascript:alert(1)", None), ("http://x.test/a.jpg", None), ("https://i.scdn.co/a", "https://i.scdn.co/a")):
        r = client.post(
            "/journal/entry",
            json={"text": "hi", "track_id": "t", "playlist_id": "p", "track_image": url},
            headers=headers,
        )
        assert r.get_json()["entry"]["track_image"] == kept


# ---------- session cookie ----------

def test_session_cookie_is_httponly_and_token_is_not_in_the_body(client):
    r = register(client)
    assert "token" not in r.get_json()
    cookie = session_cookie(r)
    assert "HttpOnly" in cookie
    assert "SameSite=Lax" in cookie
    assert "Max-Age=" in cookie


def test_cookie_is_secure_over_https(client):
    r = client.post(
        "/auth/register",
        json={"username": "rider", "email": "rider@example.com", "password": "metrocard1"},
        base_url="https://localhost",
    )
    assert "Secure" in session_cookie(r)


def test_logout_clears_the_cookie(client):
    auth(client)
    r = client.post("/auth/logout")
    assert r.status_code == 200
    cookie = session_cookie(r)
    assert "Max-Age=0" in cookie or "Expires=Thu, 01 Jan 1970" in cookie


def test_writes_without_the_csrf_header_are_refused(client):
    headers = auth(client)
    bare = app.test_client(use_cookies=False)  # no X-Requested-With, like a form on another site
    r = bare.post(
        "/journal/entry",
        json={"text": "hi", "track_id": "t", "playlist_id": "p"},
        headers=headers,
    )
    assert r.status_code == 403
    assert bare.post("/auth/login", json={"email": "rider@example.com", "password": "metrocard1"}).status_code == 403
    # Reads are not blocked.
    assert bare.get("/auth/user", headers=headers).status_code == 200


def test_bearer_header_is_no_longer_accepted(client):
    token = session_cookie(register(client)).split(";")[0].split("=", 1)[1]
    assert client.get("/auth/user", headers={"Authorization": f"Bearer {token}"}).status_code == 401
