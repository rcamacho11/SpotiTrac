from flask import Flask
from flask_cors import CORS
from flask_admin import Admin
from .extensions import db, login_manager
from .config import Config
from .models import User

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    login_manager.init_app(app)
    CORS(app)
    Admin(app, name='SpotiTrac Admin')

    with app.app_context():
        from . import routes  # Import routes after extensions are initialized
        db.create_all()

    return app