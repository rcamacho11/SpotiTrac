// src/components/SpotifyCallback.jsx
import React, { useEffect, useContext, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { getAccessToken } from '../services/spotifyAuth';

const SpotifyCallback = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setAuth } = useContext(AuthContext);
    const hasRun = useRef(false); // Prevent multiple runs

    useEffect(() => {
        if (hasRun.current) return; // Skip if already run
        hasRun.current = true;

        const urlParams = new URLSearchParams(location.search);
        const code = urlParams.get('code');

        console.log('Spotify callback: code=', code);

        if (code) {
            getAccessToken(code)
                .then(accessToken => {
                    console.log('Access token received:', accessToken);
                    if (accessToken) {
                        localStorage.setItem('spotify_token', 'spotify-auth-token');
                        setAuth(true);
                        navigate('/home');
                    } else {
                        console.error('Failed to get access token');
                        navigate('/login');
                    }
                })
                .catch(err => {
                    console.error('Spotify callback error:', err);
                    navigate('/login');
                });
        } else {
            console.error('No authorization code found');
            navigate('/login');
        }
    }, [navigate, setAuth]);

    return <div>Loading...</div>;
};

export default SpotifyCallback;