// // App.jsx - Main Application Component
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import Profile from './components/Profile';
import Settings from './components/Settings';
import SharePlaylist from './components/SharePlaylist';
import Toolbar from './components/Toolbar/Toolbar';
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

  return (
    <div className="app-container">
      <Toolbar isAuthPage={isAuthPage} isAuthenticated={isAuthenticated} />
      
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
        <Route
          path="/profile"
          element={isAuthenticated ? (
            <Profile />
          ) : (
            <Navigate to="/login" />
          )}
        />
        <Route
          path="/settings"
          element={isAuthenticated ? (
            <Settings />
          ) : (
            <Navigate to="/login" />
          )}
        />
        <Route
          path="/share-playlist"
          element={isAuthenticated ? (
            <SharePlaylist />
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