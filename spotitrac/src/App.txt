// App.jsx - Main Application Component
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FaCog, FaUser, FaArrowRight } from 'react-icons/fa';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import Profile from './components/Profile'; // 🆕 new page
import Settings from './components/Settings'; // 🆕 new page
import SharePlaylist from './components/SharePlaylist'; // 🆕 new page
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
    window.location.href = '/login'; // redirect after logout
  };

  return (
    <div className="app-container">
      {/* Always show the white stripe and navbar */}
      <div className="top-stripe"></div>
      <nav className="navbar">
            <div
        className="navbar-left"
        style={{ cursor: 'pointer' }}
        onClick={() => window.location.href = '/home'}
      >
        SpotiTrac
      </div>


        {/* Hide icons only on login/signup */}
        {!isAuthPage && (
          <div className="navbar-right">
            {/* ⚙️ Settings Dropdown */}
            <div className="dropdown">
              <div className="icon-circle"><FaCog className="icon" /></div>
              <div className="dropdown-content">
                <div
                  className="dropdown-item"
                  onClick={() => window.location.href = '/settings'}
                >
                  Settings
                </div>
                <div className="dropdown-item">Preferences</div>
              </div>
            </div>

            {/* 👤 Profile Dropdown */}
            <div className="dropdown">
              <div className="icon-circle"><FaUser className="icon" /></div>
              <div className="dropdown-content">
                <div
                  className="dropdown-item"
                  onClick={() => window.location.href = '/profile'}
                >
                  Profile
                </div>
                <div className="dropdown-item" onClick={handleLogout}>
                  Logout
                </div>
              </div>
            </div>

            {/* ➡️ Arrow Dropdown - white icon, no circle */}
            <div className="dropdown">
              <FaArrowRight className="icon arrow-white" />
              <div className="dropdown-content">
                <div
                  className="dropdown-item"
                  onClick={() => window.location.href = '/share-playlist'}
                >
                  Share Playlist
                </div>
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
        {/* 🆕 Profile Route */}
        <Route
          path="/profile"
          element={isAuthenticated ? (
            <Profile />
          ) : (
            <Navigate to="/login" />
          )}
        />
        {/* 🆕 Settings Route */}
        <Route
          path="/settings"
          element={isAuthenticated ? (
            <Settings />
          ) : (
            <Navigate to="/login" />
          )}
        />
        {/* 🆕 Share Playlist Route */}
        <Route
          path="/share-playlist"
          element={isAuthenticated ? (
            <SharePlaylist />
          ) : (
            <Navigate to="/login" />
          )}
        />
        {/* Default */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </div>
  );
}

export default AppWrapper;
