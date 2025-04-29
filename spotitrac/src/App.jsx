// App.jsx - Main Application Component
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('token') ? true : false
  );

  const setAuth = (boolean) => {
    setIsAuthenticated(boolean);
  };

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route 
            path="/login" 
            element={!isAuthenticated ? (
              <Login setAuth={setAuth} />
            ) : (
              <Navigate to="/home" />
            )} 
          />
          <Route 
            path="/signup" 
            element={!isAuthenticated ? (
              <Signup setAuth={setAuth} />
            ) : (
              <Navigate to="/home" />
            )} 
          />
          <Route 
            path="/home" 
            element={isAuthenticated ? (
              <Home setAuth={setAuth} />
            ) : (
              <Navigate to="/login" />
            )} 
          />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;