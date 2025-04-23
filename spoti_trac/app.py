from flask import Flask, render_template, redirect, url_for, flash
from werkzeug.security import generate_password_hash, check_password_hash
from flask_cors import CORS
from flask_admin import Admin
import config
from spoti_trac.extensions import db, login_manager

# create Flask app
def create_app():
    app = Flask(__name__)
    app.config.from_object(config.Config)

    # initialize extensions
    db.init_app(app)
    login_manager.init_app(app)
    CORS(app)
    Admin(app, name='SpotiTrac Admin')

    # import models after db is initialized to avoid circular imports
    from models import User
    from forms import LoginForm, SignupForm

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    @app.route('/signup', methods=['GET', 'POST'])
    def signup():
        from flask_login import current_user
        if current_user.is_authenticated:
            return redirect(url_for('dashboard'))
        form = SignupForm()
        if form.validate_on_submit():
            hashed = generate_password_hash(form.password.data)
            user = User(username=form.username.data, password=hashed)
            db.session.add(user)
            db.session.commit()
            flash('Account created! Please log in.', 'success')
            return redirect(url_for('login'))
        return render_template('signup.html', form=form)

    @app.route('/login', methods=['GET', 'POST'])
    def login():
        from flask_login import current_user, login_user
        if current_user.is_authenticated:
            return redirect(url_for('dashboard'))
        form = LoginForm()
        if form.validate_on_submit():
            user = User.query.filter_by(username=form.username.data).first()
            if user and check_password_hash(user.password, form.password.data):
                login_user(user)
                return redirect(url_for('dashboard'))
            flash('Invalid credentials', 'danger')
        return render_template('login.html', form=form)

    @app.route('/dashboard')
    @login_manager.login_required
    def dashboard():
        from flask_login import current_user
        return render_template('dashboard.html', name=current_user.username)

    @app.route('/logout')
    def logout():
        from flask_login import logout_user
        logout_user()
        return redirect(url_for('login'))

    # create tables on startup
def init_app():
    app = create_app()
    with app.app_context():
        db.create_all()
    return app

if __name__ == '__main__':
    app = init_app()
    app.run(debug=True)