// App.jsx - Main Application Component
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FaCog, FaUser, FaArrowRight } from 'react-icons/fa';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import './App.css';

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('token') ? true : false
  );

  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <div className="app-container">
      {/* Always show the white stripe and navbar */}
      <div className="top-stripe"></div>
      <nav className="navbar">
        <div className="navbar-left">SpotiTrac</div>

        {/* Hide icons only on login/signup */}
        {!isAuthPage && (
          <div className="navbar-right">

            {/* ⚙️ Settings Dropdown */}
            <div className="dropdown">
              <div className="icon-circle"><FaCog className="icon" /></div>
              <div className="dropdown-content">
                <div className="dropdown-item">Settings</div>
                <div className="dropdown-item">Preferences</div>
              </div>
            </div>

            {/* 👤 Profile Dropdown */}
            <div className="dropdown">
              <div className="icon-circle"><FaUser className="icon" /></div>
              <div className="dropdown-content">
                <div className="dropdown-item">Profile</div>
                <div className="dropdown-item" onClick={handleLogout}>Logout</div>
              </div>
            </div>

            {/* ➡️ Arrow Dropdown - white icon, no circle */}
            <div className="dropdown">
              <FaArrowRight className="icon arrow-white" />
              <div className="dropdown-content">
                <div className="dropdown-item">Share Playlist</div>
              </div>
            </div>

          </div>
        )}
      </nav>

      {/* App Routes */}
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? (
            <Login setAuth={setIsAuthenticated} />
          ) : (
            <Navigate to="/home" />
          )}
        />
        <Route
          path="/signup"
          element={!isAuthenticated ? (
            <Signup setAuth={setIsAuthenticated} />
          ) : (
            <Navigate to="/home" />
          )}
        />
        <Route
          path="/home"
          element={isAuthenticated ? (
            <Home setAuth={setIsAuthenticated} />
          ) : (
            <Navigate to="/login" />
          )}
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </div>
  );
}

export default AppWrapper;
