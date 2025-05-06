// components/Login.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../services/spotifyAuth'; // ⭐ Add this line
import './Auth.css';

const Login = ({ setAuth }) => {
  const [inputs, setInputs] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const { email, password } = inputs;

  const onChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();

    try {
      // DEMO MODE: Skip API call and just simulate successful login
      /*
      const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const parseRes = await response.json();
      if (parseRes.token) {
        localStorage.setItem('token', parseRes.token);
        setAuth(true);
      } else {
        setError(parseRes.message || 'Invalid credentials');
        return;
      }
      */

      // DEMO MODE: Always succeed in demo mode
      console.log('Demo login successful:', { email, password });
      localStorage.setItem('token', 'fake-jwt-token');
      setAuth(true);

    } catch (err) {
      setError('Invalid credentials');
      console.error(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h1 className="auth-title">Login</h1>
      {error && <p className="error-message">{error}</p>}
      
      {/* === Your Existing Email/Password Form === */}
      <form onSubmit={onSubmitForm} className="auth-form">
        <input
          type="email"
          name="email"
          placeholder="Email"
          className="auth-input"
          value={email}
          onChange={onChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          className="auth-input"
          value={password}
          onChange={onChange}
          required
        />
        <button className="auth-button">Login</button>
      </form>

      <p className="auth-redirect">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </p>

      {/* === Spotify Login Option === */}
      <div className="spotify-login-section">
        <p style={{ margin: '20px 0' }}>OR</p>
        <button
          className="spotify-login-button"
          onClick={redirectToAuthCodeFlow}
          style={{
            backgroundColor: '#1DB954',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            fontSize: '16px',
            borderRadius: '30px',
            cursor: 'pointer'
          }}
        >
          Login with Spotify
        </button>
      </div>
    </div>
  );
};

export default Login;
