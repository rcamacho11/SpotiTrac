from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///music_app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.urandom(24)
db = SQLAlchemy(app)

# Association table for playlists and songs
playlist_songs = db.Table('playlist_songs',
    db.Column('playlist_id', db.Integer, db.ForeignKey('playlist.id'), primary_key=True),
    db.Column('song_id', db.Integer, db.ForeignKey('song.id'), primary_key=True)
)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    playlists = db.relationship('Playlist', backref='creator', lazy='dynamic')
    likes = db.relationship('Like', backref='user', lazy='dynamic')
    comments = db.relationship('Comment', backref='user', lazy='dynamic')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    def __repr__(self):
        return f'<User {self.username}>'

class Song(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    spotify_id = db.Column(db.String(100), unique=True, nullable=False)
    title = db.Column(db.String(100), nullable=False)
    artist = db.Column(db.String(100), nullable=False)
    album = db.Column(db.String(100))
    duration = db.Column(db.Integer)
    likes = db.relationship('Like', backref='song', lazy='dynamic')
    comments = db.relationship('Comment', backref='song', lazy='dynamic')
    def __repr__(self):
        return f'<Song {self.title} by {self.artist}>'

class Playlist(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    songs = db.relationship('Song', secondary=playlist_songs, backref=db.backref('playlists', lazy='dynamic'))
    def __repr__(self):
        return f'<Playlist {self.name}>'

class Like(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    song_id = db.Column(db.Integer, db.ForeignKey('song.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    __table_args__ = (db.UniqueConstraint('user_id', 'song_id', name='unique_user_song_like'),)
    def __repr__(self):
        return f'<Like by User {self.user_id} on Song {self.song_id}>'

class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    song_id = db.Column(db.Integer, db.ForeignKey('song.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    def __repr__(self):
        return f'<Comment by User {self.user_id} on Song {self.song_id}>'

# Token verification decorator
def token_required(f):
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').split(' ')[1] if 'Authorization' in request.headers else None
        if not token:
            return jsonify({"message": "Token is missing"}), 401
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
        except:
            return jsonify({"message": "Token is invalid"}), 401
        return f(current_user, *args, **kwargs)
    decorated.__name__ = f.__name__
    return decorated

# Authentication routes
@app.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"message": "Email already registered"}), 400
    if User.query.filter_by(username=data['username']).first():
        return jsonify({"message": "Username already taken"}), 400
    new_user = User(username=data['username'], email=data['email'])
    new_user.set_password(data['password'])
    db.session.add(new_user)
    db.session.commit()
    token = jwt.encode({'user_id': new_user.id, 'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1)}, app.config['SECRET_KEY'], algorithm='HS256')
    return jsonify({"token": token, "user": {"username": new_user.username, "email": new_user.email}}), 201

@app.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({"message": "Invalid email or password"}), 401
    token = jwt.encode({'user_id': user.id, 'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1)}, app.config['SECRET_KEY'], algorithm='HS256')
    return jsonify({"token": token, "user": {"username": user.username, "email": user.email}}), 200

# Sync tracks and get feedback
@app.route('/sync_and_get_feedback', methods=['POST'])
@token_required
def sync_and_get_feedback(current_user):
    data = request.get_json()
    tracks = data.get('tracks', [])
    result = []
    for track in tracks:
        song = Song.query.filter_by(spotify_id=track['spotify_id']).first()
        if not song:
            song = Song(
                spotify_id=track['spotify_id'],
                title=track['title'],
                artist=track['artist'],
                album=track.get('album', ''),
                duration=track.get('duration', 0)
            )
            db.session.add(song)
            db.session.commit()
        likes = Like.query.filter_by(song_id=song.id).count()
        user_liked = Like.query.filter_by(user_id=current_user.id, song_id=song.id).first() is not None
        comments = Comment.query.filter_by(song_id=song.id).order_by(Comment.created_at.desc()).all()
        comments_data = [{'id': c.id, 'content': c.content, 'username': c.user.username, 'created_at': c.created_at.isoformat()} for c in comments]
        result.append({
            'spotify_id': song.spotify_id,
            'local_id': song.id,
            'likes': likes,
            'user_liked': user_liked,
            'comments': comments_data
        })
    return jsonify(result), 200

# Toggle like
@app.route('/toggle_like', methods=['POST'])
@token_required
def toggle_like(current_user):
    data = request.get_json()
    song_id = data.get('song_id')
    if not song_id:
        return jsonify({'error': 'Song ID is required'}), 400
    like = Like.query.filter_by(user_id=current_user.id, song_id=song_id).first()
    if like:
        db.session.delete(like)
        action = 'unliked'
    else:
        like = Like(user_id=current_user.id, song_id=song_id)
        db.session.add(like)
        action = 'liked'
    db.session.commit()
    total_likes = Like.query.filter_by(song_id=song_id).count()
    return jsonify({'action': action, 'total_likes': total_likes}), 200

# Post comment
@app.route('/post_comment', methods=['POST'])
@token_required
def post_comment(current_user):
    data = request.get_json()
    song_id = data.get('song_id')
    content = data.get('content')
    if not song_id or not content:
        return jsonify({'error': 'Song ID and content are required'}), 400
    comment = Comment(content=content, user_id=current_user.id, song_id=song_id)
    db.session.add(comment)
    db.session.commit()
    return jsonify({'id': comment.id, 'content': comment.content, 'username': current_user.username, 'created_at': comment.created_at.isoformat()}), 201

def initialize_db():
    with app.app_context():
        db.create_all()

if __name__ == '__main__':
    initialize_db()
    app.run(debug=True)