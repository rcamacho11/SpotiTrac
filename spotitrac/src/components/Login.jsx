import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../services/spotifyAuth';
import spotitracVideo from './import/SpotiTrac.mp4'; // Import the video file
import './Auth.css';

const Login = ({ setAuth }) => {
  const [inputs, setInputs] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const { email, password } = inputs;

  const onChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include', // Important for CORS with cookies
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
        setAuth(true);
        navigate('/home');
      } else {
        throw new Error('No token received');
      }

    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // For demo purposes if backend isn't ready
  const handleDemoLogin = () => {
    localStorage.setItem('token', 'demo-jwt-token');
    setAuth(true);
    navigate('/home');
  };

  return (
    <div className="auth-container">
      {/* Background Video */}
      <video autoPlay muted loop className="video-background">
        <source src={spotitracVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      <div className="auth-card">
        <div className="auth-logo">
          <h1>SpotiTrac</h1>
          <p>Your music journal</p>
        </div>
        
        <h2 className="auth-title">Login</h2>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form onSubmit={onSubmitForm} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Your email"
              value={email}
              onChange={onChange}
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Your password"
              value={password}
              onChange={onChange}
              required
              disabled={isLoading}
            />
          </div>
          
          <button 
            type="submit" 
            className="auth-button" 
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div className="auth-separator">
          <span>OR</span>
        </div>
        
        <button
          onClick={redirectToAuthCodeFlow}
          className="spotify-button"
        >
          <i className="fab fa-spotify"></i> Continue with Spotify
        </button>
        
        {/* Demo login button - use this for testing */}
        <button 
          onClick={handleDemoLogin} 
          className="demo-button"
        >
          Demo Login
        </button>
        
        <div className="auth-footer">
          <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;