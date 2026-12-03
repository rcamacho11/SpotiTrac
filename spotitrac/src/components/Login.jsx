// Log in (Figma: Login).
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import Icon from './ui/Icon';
import { login } from '../services/api';
import { redirectToAuthCodeFlow } from '../services/spotifyAuth';
import { devLoginEnabled, loginAsDevRider } from '../services/devAccount';

const Login = ({ setAuth }) => {
  const [inputs, setInputs] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => setInputs({ ...inputs, [e.target.name]: e.target.value });

  const run = async (doLogin) => {
    setError('');
    setIsLoading(true);
    try {
      await doLogin();
      setAuth(true);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
      setIsLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    run(() => login(inputs.email.trim(), inputs.password));
  };

  return (
    <AuthLayout
      headline={<>Welcome back,<br />rider.</>}
      intro="Log in to pick up your journal where you left it."
      title="Log in"
      stub={
        <>
          <div className="auth-stub-row">
            <span>New to SpotiTrac?</span>
            <Link to="/signup">
              Get a ticket <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          {devLoginEnabled() && (
            <button
              type="button"
              className="btn btn--outline btn--block auth-dev"
              onClick={() => run(loginAsDevRider)}
              disabled={isLoading}
            >
              Dev login · test rider
            </button>
          )}
        </>
      }
    >
      {error && <p className="form-error" role="alert">{error}</p>}
      <form onSubmit={onSubmit} className="auth-form">
        <div className="field">
          <label htmlFor="email" className="field__label t-overline">Email</label>
          <input
            className="input"
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={inputs.email}
            onChange={onChange}
            required
            disabled={isLoading}
          />
        </div>
        <div className="field">
          <label htmlFor="password" className="field__label t-overline">Password</label>
          <input
            className="input"
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={inputs.password}
            onChange={onChange}
            required
            disabled={isLoading}
          />
        </div>
        <button type="submit" className="btn btn--primary btn--block" disabled={isLoading}>
          {isLoading ? 'Logging in…' : 'Log in'} <Icon name="arrow-right" size={16} />
        </button>
      </form>
      <div className="auth-or">or</div>
      <button type="button" onClick={redirectToAuthCodeFlow} className="btn btn--spotify btn--block">
        <Icon name="spotify" size={20} /> Continue with Spotify
      </button>
    </AuthLayout>
  );
};

export default Login;
