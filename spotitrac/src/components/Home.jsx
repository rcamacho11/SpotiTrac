// components/Home.jsx
import React, { useEffect, useState } from 'react';
import './Home.css';
import { getAccessToken, fetchSpotifyProfile, fetchUserPlaylists, redirectToAuthCodeFlow } from '../services/spotifyAuth';

const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);

  // === Spotify Auth + Profile Fetch ===
  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        console.log('Exchanging code for token...');
        const token = await getAccessToken(code);
        localStorage.setItem("token", token);
        setAuth(true);

        const profileData = await fetchSpotifyProfile(token);
        console.log('Fetched profile:', profileData);
        setProfile(profileData);
      } else {
        const token = localStorage.getItem("token");
        if (token) {
          const profileData = await fetchSpotifyProfile(token);
          console.log('Fetched profile:', profileData);
          setProfile(profileData);
        }
      }
    }

    handleAuth();
  }, [setAuth]);

  // === Fetch Spotify Playlists ===
  const handleFetchSpotifyPlaylists = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You are not logged in with Spotify.');
      return;
    }

    const data = await fetchUserPlaylists(token);
    console.log("Fetched Spotify playlists:", data);

    if (data && data.items && data.items.length > 0) {
      const spotifyFormatted = data.items.map((item) => ({
        title: item.name,
        link: item.external_urls?.spotify || '#'
      }));
      setPlaylists(spotifyFormatted);
      setSelectedIndex(null);
    } else {
      alert('No playlists found or error fetching playlists.');
    }
  };

  return (
    <div className="home-wrapper">
      {/* === Spotify Profile Section === */}
      <div className="spotify-profile">
        {!profile ? (
          <div>
            <p>You are not logged in with Spotify.</p>
            <button
              onClick={redirectToAuthCodeFlow}
              style={{
                marginTop: '1rem',
                backgroundColor: '#1DB954',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '30px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              Login with Spotify
            </button>
          </div>
        ) : (
          <div>
            <h2>Welcome, {profile.display_name}!</h2>

            {profile.images?.[0]?.url && (
              <img
                src={profile.images[0].url}
                alt="Profile"
                width="150"
                style={{ borderRadius: '50%', marginTop: '10px' }}
              />
            )}

            <p>Email: {profile.email || 'Not available'}</p>

            {profile.external_urls?.spotify ? (
              <p>
                Spotify Profile:{' '}
                <a href={profile.external_urls.spotify} target="_blank" rel="noreferrer">
                  {profile.external_urls.spotify}
                </a>
              </p>
            ) : (
              <p>No Spotify profile link available.</p>
            )}
          </div>
        )}

        {profile && (
          <button onClick={handleFetchSpotifyPlaylists} style={{ marginTop: '1rem' }}>
            Load My Spotify Playlists
          </button>
        )}
      </div>

      {/* === Playlist Cards === */}
      <div className="main-content">
        {playlists.map((playlist, index) => (
          <div
            key={`playlist-${index}`}
            className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => setSelectedIndex(index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
          >
            {playlist.title}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
