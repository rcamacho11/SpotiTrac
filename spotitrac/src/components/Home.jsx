// src/components/Home.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackgroundVideo from '../import/SpotiTrac.mp4';
import { fetchUserPlaylists } from '../services/spotifyAuth';
import '../styles/Home.css';

const Home = () => {
    const videoRef = useRef(null);
    const hasFetched = useRef(false); // Prevent multiple fetches
    const [playlists, setPlaylists] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;

        // Handle video autoplay
        if (videoRef.current) {
            videoRef.current.play().catch(error => {
                console.error("Video autoplay failed:", error);
            });
        }

        // Fetch playlists
        const getPlaylists = async () => {
            try {
                const accessToken = localStorage.getItem('access_token');
                console.log('Home: Checking access_token:', accessToken ? 'Present' : 'Missing');
                if (!accessToken) {
                    setError('Please connect your Spotify account.');
                    navigate('/connect-spotify');
                    return;
                }

                const data = await fetchUserPlaylists();
                if (data && data.items) {
                    setPlaylists(data.items);
                } else {
                    setError('Failed to fetch playlists. Please reconnect your Spotify account.');
                    navigate('/connect-spotify');
                }
            } catch (err) {
                console.error('Error fetching playlists:', err);
                setError('An error occurred while fetching playlists.');
                navigate('/connect-spotify');
            }
        };

        getPlaylists();
    }, [navigate]);

    return (
        <div className="home-page">
            <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                className="video-background"
            >
                <source src={BackgroundVideo} type="video/mp4" />
            </video>
            <div className="home-content">
                <h1>Your Playlists</h1>
                {error && <p className="error-message">{error}</p>}
                <div className="playlist-container">
                    {playlists.length > 0 ? (
                        playlists.map(playlist => (
                            <div key={playlist.id} className="playlist-ticket">
                                <h3>{playlist.name}</h3>
                                <p>{playlist.tracks.total} tracks</p>
                                {playlist.images && playlist.images.length > 0 && (
                                    <img
                                        src={playlist.images[0].url}
                                        alt={playlist.name}
                                        className="playlist-image"
                                    />
                                )}
                            </div>
                        ))
                    ) : (
                        <p>No playlists found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;