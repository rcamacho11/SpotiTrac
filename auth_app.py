from flask import Flask, jsonify, request, make_response
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os

app = Flask(__name__)

# Updated CORS configuration to include both localhost and 127.0.0.1
CORS(app, 
     resources={r"/*": {
         "origins": ["http://localhost:3000", "http://127.0.0.1:3000","https://spoti-trac.vercel.app"],
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization"],
         "supports_credentials": True
     }})

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///music_app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

db = SQLAlchemy(app)

# User model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=False)
    spotify_id = db.Column(db.String(120), unique=True, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    
    # Add relationship to journal entries
    journal_entries = db.relationship('JournalEntry', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

# Journal entry model for song feedback
class JournalEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    track_id = db.Column(db.String(120), nullable=False)
    playlist_id = db.Column(db.String(120), nullable=False)
    track_name = db.Column(db.String(200), nullable=True)
    track_image = db.Column(db.String(500), nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'text': self.text,
            'timestamp': self.timestamp.isoformat(),
            'user_id': self.user_id,
            'track_id': self.track_id,
            'playlist_id': self.playlist_id,
            'track_name': self.track_name,
            'track_image': self.track_image
        }

# CORS preflight request handler - Updated to include 127.0.0.1
@app.after_request
def after_request(response):
    origin = request.headers.get('Origin', '')
    if origin in ["http://localhost:3000", "http://127.0.0.1:3000"]:
        response.headers.add('Access-Control-Allow-Origin', origin)
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

# Handle OPTIONS requests - Updated to include 127.0.0.1
@app.route('/', methods=['OPTIONS'])
@app.route('/<path:path>', methods=['OPTIONS'])
def options_handler(path=None):
    response = make_response()
    origin = request.headers.get('Origin')
    if origin in ["http://localhost:3000", "http://127.0.0.1:3000"]:
        response.headers.add('Access-Control-Allow-Origin', origin)
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

# JWT token verification middleware
def token_required(f):
    def decorated(*args, **kwargs):
        token = None
        
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
        
        if not token:
            return jsonify({"message": "Authentication required"}), 401
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
            
            if not current_user:
                return jsonify({"message": "User not found"}), 401
                
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Token expired. Please log in again."}), 401
        except (jwt.InvalidTokenError, Exception) as e:
            return jsonify({"message": f"Invalid token: {str(e)}"}), 401
        
        return f(current_user, *args, **kwargs)
    
    decorated.__name__ = f.__name__  # Fix for endpoint name
    return decorated

# Authentication routes
@app.route('/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"message": "No input data provided"}), 400
        
        # Validate required fields
        for field in ['username', 'email', 'password']:
            if field not in data or not data[field]:
                return jsonify({"message": f"Missing required field: {field}"}), 400
        
        # Check if email already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({"message": "Email already registered"}), 400
        
        # Check if username already exists
        if User.query.filter_by(username=data['username']).first():
            return jsonify({"message": "Username already taken"}), 400
        
        # Create new user
        new_user = User(username=data['username'], email=data['email'])
        new_user.set_password(data['password'])
        
        db.session.add(new_user)
        db.session.commit()
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': new_user.id,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=30)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        # Handle PyJWT version differences
        if isinstance(token, bytes):
            token = token.decode('utf-8')
        
        return jsonify({
            "token": token, 
            "user": {
                "id": new_user.id,
                "username": new_user.username, 
                "email": new_user.email
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

@app.route('/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"message": "No input data provided"}), 400
        
        # Check required fields
        for field in ['email', 'password']:
            if field not in data or not data[field]:
                return jsonify({"message": f"Missing required field: {field}"}), 400
        
        # Find user by email
        user = User.query.filter_by(email=data['email']).first()
        
        # Check if user exists and password is correct
        if not user or not user.check_password(data['password']):
            return jsonify({"message": "Invalid email or password"}), 401
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=30)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        # For JWT in newer versions of PyJWT
        if isinstance(token, bytes):
            token = token.decode('utf-8')
        
        return jsonify({
            "token": token, 
            "user": {
                "id": user.id,
                "username": user.username, 
                "email": user.email,
                "spotify_id": user.spotify_id
            }
        }), 200
        
    except Exception as e:
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

# Protected route to get user info
@app.route('/auth/user', methods=['GET'])
@token_required
def get_user(current_user):
    return jsonify({
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "spotify_id": current_user.spotify_id
    }), 200

# Link Spotify account
@app.route('/auth/link-spotify', methods=['POST'])
@token_required
def link_spotify(current_user):
    try:
        data = request.get_json()
        
        if not data or 'spotify_id' not in data:
            return jsonify({"message": "No Spotify ID provided"}), 400
            
        spotify_id = data['spotify_id']
        
        # Update user's Spotify ID
        current_user.spotify_id = spotify_id
        db.session.commit()
        
        return jsonify({
            "message": "Spotify account linked successfully",
            "spotify_id": spotify_id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

# Journal entry routes - Fixed route path
@app.route('/journal/entry', methods=['POST'])
@token_required
def create_journal_entry(current_user):
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"message": "No input data provided"}), 400
            
        # Validate required fields
        required_fields = ['text', 'track_id', 'playlist_id']
        for field in required_fields:
            if field not in data:
                return jsonify({"message": f"Missing required field: {field}"}), 400
                
        new_entry = JournalEntry(
            text=data['text'],
            user_id=current_user.id,
            track_id=data['track_id'],
            playlist_id=data['playlist_id'],
            track_name=data.get('track_name'),
            track_image=data.get('track_image')
        )
        
        db.session.add(new_entry)
        db.session.commit()
        
        return jsonify({
            "message": "Journal entry created", 
            "entry": new_entry.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

@app.route('/journal/entries/<track_id>', methods=['GET'])
@token_required
def get_journal_entries_by_track(current_user, track_id):
    try:
        entries = JournalEntry.query.filter_by(
            user_id=current_user.id, 
            track_id=track_id
        ).order_by(JournalEntry.timestamp.desc()).all()
        
        return jsonify({
            "entries": [entry.to_dict() for entry in entries]
        }), 200
        
    except Exception as e:
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

@app.route('/journal/top-tracks', methods=['GET'])
@token_required
def get_top_journaled_tracks(current_user):
    try:
        # Get tracks with the most journal entries
        result = db.session.query(
            JournalEntry.track_id, 
            db.func.count(JournalEntry.id).label('count')
        ).filter_by(user_id=current_user.id).group_by(
            JournalEntry.track_id
        ).order_by(db.func.count(JournalEntry.id).desc()).limit(5).all()
        
        # Get more details about each track
        top_tracks = []
        for track_id, count in result:
            # Get the most recent entry for this track to get the name and image
            recent_entry = JournalEntry.query.filter_by(
                user_id=current_user.id,
                track_id=track_id
            ).order_by(JournalEntry.timestamp.desc()).first()
            
            track_info = {
                "track_id": track_id,
                "count": count
            }
            
            if recent_entry:
                track_info["track_name"] = recent_entry.track_name
                track_info["track_image"] = recent_entry.track_image
                
            top_tracks.append(track_info)
        
        return jsonify({"top_tracks": top_tracks}), 200
        
    except Exception as e:
        return jsonify({"message": f"An error occurred: {str(e)}"}), 500

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Service is running"}), 200

# Create database tables
def initialize_db():
    with app.app_context():
        db.create_all()
        # Create a test user if none exists
        if User.query.count() == 0:
            test_user = User(username="testuser", email="test@example.com")
            test_user.set_password("password123")
            db.session.add(test_user)
            db.session.commit()
            print("Created test user: email=test@example.com, password=password123")

if __name__ == '__main__':
    initialize_db()
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)