// components/Home.jsx
import React, { useEffect, useState } from 'react';
import './Home.css';
import { getAccessToken, fetchSpotifyProfile, fetchUserPlaylists } from '../services/spotifyAuth';

const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [spotifyPlaylists, setSpotifyPlaylists] = useState([]);
  const [playlists, setPlaylists] = useState([
    { title: 'Playlist 1: Likes/Dislikes and Comments', link: 'https://example.com/playlist1' },
    { title: 'Playlist 2: Another Playlist Example', link: 'https://example.com/playlist2' }
  ]);

  const [selectedIndex, setSelectedIndex] = useState(null);

  // === 1️⃣ Spotify Auth + Profile Fetch ===
  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const token = await getAccessToken(code);
        localStorage.setItem("token", token);
        setAuth(true);

        const profileData = await fetchSpotifyProfile(token);
        setProfile(profileData);
      } else {
        const token = localStorage.getItem("token");
        if (token) {
          const profileData = await fetchSpotifyProfile(token);
          setProfile(profileData);
        }
      }
    }

    handleAuth();
  }, [setAuth]);

  // === 2️⃣ Fetch Spotify Playlists ===
  const handleFetchSpotifyPlaylists = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You are not logged in with Spotify.');
      return;
    }

    const data = await fetchUserPlaylists(token);
    if (data && data.items) {
      setSpotifyPlaylists(data.items);
    } else {
      alert('No playlists found or error fetching playlists.');
    }
  };

  // ➕ Add Playlist
  const handleAdd = () => {
    const title = prompt('Enter playlist title:');
    const link = prompt('Enter playlist link (URL):');
    if (title && link) {
      setPlaylists([...playlists, { title, link }]);
    }
  };

  // ✏️ Edit Playlist
  const handleEdit = () => {
    if (selectedIndex === null) {
      alert('Please select a playlist to edit.');
      return;
    }
    const title = prompt('Enter new playlist title:', playlists[selectedIndex].title);
    const link = prompt('Enter new playlist link (URL):', playlists[selectedIndex].link);
    if (title && link) {
      const updated = [...playlists];
      updated[selectedIndex] = { title, link };
      setPlaylists(updated);
    }
  };

  // 🗑️ Delete Playlist
  const handleDelete = () => {
    if (selectedIndex === null) {
      alert('Please select a playlist to delete.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      const updated = playlists.filter((_, idx) => idx !== selectedIndex);
      setPlaylists(updated);
      setSelectedIndex(null);
    }
  };

  return (
    <div className="home-wrapper">
      {/* === Spotify Profile Section === */}
      <div className="spotify-profile">
        {!profile ? (
          <div>Loading Spotify profile...</div>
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

        {/* Fetch Spotify Playlists */}
        <button onClick={handleFetchSpotifyPlaylists} style={{ marginTop: '1rem' }}>
          Load My Spotify Playlists
        </button>
      </div>

      {/* === Sidebar Buttons === */}
      <div className="sidebar">
        <div className="circle-button yellow" onClick={handleAdd}>Add</div>
        <div className="circle-button blue" onClick={handleEdit}>Edit</div>
        <div className="circle-button purple" onClick={handleDelete}>Delete</div>
      </div>

      {/* === Playlist Cards === */}
      <div className="main-content">
        {/* Your Manual Playlists */}
        {playlists.map((playlist, index) => (
          <div
            key={`manual-${index}`}
            className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => setSelectedIndex(index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
          >
            {playlist.title}
          </div>
        ))}

        {/* Spotify Fetched Playlists */}
        {spotifyPlaylists.map((playlist, index) => (
          <div
            key={`spotify-${index}`}
            className="playlist-card spotify-card"
            onDoubleClick={() => window.open(playlist.external_urls?.spotify, '_blank')}
            title="Double-click to open playlist"
          >
            {playlist.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
