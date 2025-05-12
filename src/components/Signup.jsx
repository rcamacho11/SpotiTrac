import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import spotitracVideo from './import/SpotiTrac.mp4'; // Import the video file
import './Auth.css';

const Signup = ({ setAuth }) => {
  const [inputs, setInputs] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const { username, email, password, confirmPassword } = inputs;

  const onChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }
    
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      // Try to register with the backend
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      
      // Set success message
      setSuccessMessage('Account created successfully! Redirecting to login...');
      
      // Redirect to login page after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Error creating account. Please try again.');
      
      // DEMO MODE: Always succeed in demo mode
      if (process.env.REACT_APP_DEMO_MODE === 'true') {
        console.log('Demo registration successful:', { username, email });
        setSuccessMessage('Demo account created successfully! Redirecting to login...');
        
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Demo signup for testing
  const handleDemoSignup = () => {
    setSuccessMessage('Demo account created successfully! Redirecting to login...');
    setTimeout(() => {
      navigate('/login');
    }, 2000);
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
        
        <h2 className="auth-title">Create Account</h2>
        
        {error && <div className="auth-error">{error}</div>}
        {successMessage && <div className="auth-success">{successMessage}</div>}
        
        <form onSubmit={onSubmitForm} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              placeholder="Choose a username"
              value={username}
              onChange={onChange}
              required
              disabled={isLoading || successMessage}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Your email address"
              value={email}
              onChange={onChange}
              required
              disabled={isLoading || successMessage}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Create a password"
              value={password}
              onChange={onChange}
              required
              disabled={isLoading || successMessage}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={onChange}
              required
              disabled={isLoading || successMessage}
            />
          </div>
          
          <button 
            type="submit" 
            className="auth-button" 
            disabled={isLoading || successMessage}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <div className="auth-separator">
          <span>OR</span>
        </div>
        
        {/* Demo signup button - use this for testing */}
        <button 
          onClick={handleDemoSignup} 
          className="demo-button"
          disabled={isLoading || successMessage}
        >
          Demo Signup
        </button>
        
        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;