// components/Login.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
      // Here you would connect to your Flask backend
      // This is a placeholder for the actual API call
      const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      // Simulate successful login for demonstration
      // In production, you would check the actual response
      // const parseRes = await response.json();
      
      // For now, we'll just simulate a successful login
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
    </div>
  );
};

export default Login;