// src/contexts/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if either backend token or Spotify token exists
    const token = localStorage.getItem('token');
    const spotifyToken = localStorage.getItem('spotify_token');
    if (token || spotifyToken) {
      setIsAuthenticated(true);
    }
  }, []);

  const setAuth = (value) => {
    setIsAuthenticated(value);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};