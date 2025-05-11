// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FaCog, FaUser, FaArrowRight } from 'react-icons/fa';
import { AuthProvider } from './contexts/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import Profile from './components/Profile';
import Settings from './components/Settings';
import SharePlaylist from './components/SharePlaylist';
import ConnectSpotify from './components/ConnectSpotify';
import SpotifyCallback from './components/SpotifyCallback';
import './styles/App.css';

function AppWrapper() {
    return (
        <Router>
            <AuthProvider>
                <App />
            </AuthProvider>
        </Router>
    );
}

function App() {
    const location = useLocation();
    const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/connect-spotify';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        window.location.href = '/login';
    };

    return (
        <div className="app-container">
            <div className="top-stripe"></div>
            <nav className="navbar">
                <div
                    className="navbar-left"
                    style={{ cursor: 'pointer' }}
                    onClick={() => window.location.href = '/home'}
                >
                    SpotiTrac
                </div>
                {!isAuthPage && (
                    <div className="navbar-right">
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
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/home" element={<Home />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/share-playlist" element={<SharePlaylist />} />
                <Route path="/connect-spotify" element={<ConnectSpotify />} />
                <Route path="/callback" element={<SpotifyCallback />} />
                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
        </div>
    );
}

export default AppWrapper;