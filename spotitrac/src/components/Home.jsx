// components/Home.jsx
import React from 'react';
import './Home.css';

const Home = ({ setAuth }) => {
  const logout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    setAuth(false);
  };

  return (
    <div className="home-container">
      <nav className="navbar">
        <h1 className="nav-logo">SpotiTrac</h1>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </nav>
      <div className="home-content">
        <h2>Welcome to SpotiTrac</h2>
        <p>This is the home page of your application.</p>
        {/* Add your music app content here */}
      </div>
    </div>
  );
};

export default Home;