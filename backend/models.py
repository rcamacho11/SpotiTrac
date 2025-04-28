from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt

db = SQLAlchemy()
bcrypt = Bcrypt()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)

    @classmethod
    def create(cls, username, password):
        pw_hash = bcrypt.generate_password_hash(password).decode('utf-8')
        user = cls(username=username, password_hash=pw_hash)
        db.session.add(user)
        db.session.commit()
        return user

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)
