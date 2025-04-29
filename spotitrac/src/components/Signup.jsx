// components/Signup.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

const Signup = ({ setAuth }) => {
  const [inputs, setInputs] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const { username, email, password, confirmPassword } = inputs;

  const onChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    try {
      // Here you would connect to your Flask backend
      // This is a placeholder for the actual API call
      const response = await fetch('http://localhost:5000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      
      // Simulate successful registration for demonstration
      // In production, you would check the actual response
      // const parseRes = await response.json();
      
      // For now, we'll just simulate a successful registration
      localStorage.setItem('token', 'fake-jwt-token');
      setAuth(true);
      
    } catch (err) {
      setError('Error creating account');
      console.error(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h1 className="auth-title">Sign Up</h1>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={onSubmitForm} className="auth-form">
        <input
          type="text"
          name="username"
          placeholder="Username"
          className="auth-input"
          value={username}
          onChange={onChange}
          required
        />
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
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          className="auth-input"
          value={confirmPassword}
          onChange={onChange}
          required
        />
        <button className="auth-button">Sign Up</button>
      </form>
      <p className="auth-redirect">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Signup; 