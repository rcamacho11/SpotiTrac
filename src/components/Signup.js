import React, { useState } from 'react';
import axios from 'axios';

export default function Signup({ switchToLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await axios.post(`${API_BASE_URL}/api/login`, { username, password });
      setMessage('Signup successful! Please log in.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'An error occurred.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-80">
      <h2 className="text-xl mb-4">Sign Up</h2>
      <input
        className="w-full p-2 mb-3 border rounded"
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
      />
      <input
        type="password"
        className="w-full p-2 mb-3 border rounded"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <button type="submit" className="w-full p-2 bg-green-600 text-white rounded">Sign Up</button>
      <p className="mt-4 text-center">
        Already have an account?{' '}
        <button onClick={switchToLogin} className="text-blue-600">Log in</button>
      </p>
      {message && <p className="mt-2 text-center text-red-600">{message}</p>}
    </form>
  );
}
