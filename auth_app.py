from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import datetime

app = Flask(__name__)

CORS(app, resources={
    r"/auth/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
        "allow_headers": ["Content-Type", "Authorization"],
        "methods": ["GET", "POST", "OPTIONS"],
        "supports_credentials": True
    }
})


app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///music_app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.urandom(24)

db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    spotify_access_token = db.Column(db.String(255))
    spotify_refresh_token = db.Column(db.String(255))
    spotify_token_expires_at = db.Column(db.DateTime)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def __repr__(self):
        return f'<User {self.username}>'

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
    
    token = jwt.encode({
        'user_id': new_user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1)
    }, app.config['SECRET_KEY'], algorithm='HS256')
    
    return jsonify({"token": token, "user": {"username": new_user.username, "email": new_user.email}}), 201

@app.route('/auth/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return jsonify({}), 200  # Handle preflight request
    
    data = request.get_json()
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({"message": "Invalid email or password"}), 401
    
    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1)
    }, app.config['SECRET_KEY'], algorithm='HS256')
    
    return jsonify({"token": token, "user": {"username": user.username, "email": user.email}}), 200

@app.route('/auth/user', methods=['GET'])
def get_user():
    token = request.headers.get('Authorization', '').split(' ')[1] if 'Authorization' in request.headers else None
    
    if not token:
        return jsonify({"message": "Token is missing"}), 401
    
    try:
        data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        current_user = User.query.get(data['user_id'])
        if not current_user:
            return jsonify({"message": "User not found"}), 404
    except:
        return jsonify({"message": "Token is invalid"}), 401
    
    return jsonify({
        "username": current_user.username,
        "email": current_user.email
    }), 200

def initialize_db():
    with app.app_context():
        db.create_all()

if __name__ == '__main__':
    initialize_db()
    app.run(debug=True, port=5000)

@app.route('/spotify/callback')
def spotify_callback():
    code = request.args.get('code')
    # Exchange code for tokens
    token_response = requests.post(
        'https://accounts.spotify.com/api/token',
        data={
            'grant_type': 'authorization_code',
            'code': code,
            'redirect_uri': redirect_uri,
            'client_id': client_id,
            'client_secret': client_secret
        }
    ).json()

    access_token = token_response['access_token']
    refresh_token = token_response['refresh_token']
    expires_in = token_response['expires_in']

    # Assuming you have a way to identify the current user
    user = get_current_user()
    user.spotify_access_token = access_token
    user.spotify_refresh_token = refresh_token
    user.spotify_token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
    db.session.commit()

    return redirect('/dashboard')
def refresh_spotify_token(user):
    if user.spotify_token_expires_at <= datetime.utcnow():
        token_response = requests.post(
            'https://accounts.spotify.com/api/token',
            data={
                'grant_type': 'refresh_token',
                'refresh_token': user.spotify_refresh_token,
                'client_id': client_id,
                'client_secret': client_secret
            }
        ).json()

        user.spotify_access_token = token_response['access_token']
        user.spotify_token_expires_at = datetime.utcnow() + timedelta(seconds=token_response['expires_in'])
        db.session.commit()
def get_user_playlists(user):
    refresh_spotify_token(user)
    headers = {
        'Authorization': f'Bearer {user.spotify_access_token}'
    }
    response = requests.get('https://api.spotify.com/v1/me/playlists', headers=headers)
    return response.json()

@app.route('/auth/spotify/token', methods=['POST'])
@jwt_required()
def store_spotify_token():
    data = request.get_json()
    access_token = data.get('access_token')
    refresh_token = data.get('refresh_token')
    expires_in = data.get('expires_in')

    if not access_token or not refresh_token or not expires_in:
        return jsonify({'message': 'Missing token data'}), 400

    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'message': 'User not found'}), 404

    user.spotify_access_token = access_token
    user.spotify_refresh_token = refresh_token
    user.spotify_token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)

    db.session.commit()
    return jsonify({'message': 'Spotify tokens stored successfully'}), 200