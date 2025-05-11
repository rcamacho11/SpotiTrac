// src/components/PlaylistsPage.jsx
import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import { fetchUserPlaylists, fetchSpotifyProfile, redirectToAuthCodeFlow } from '../services/spotifyAuth';
import { AuthContext } from '../contexts/AuthContext';
import Sidebar from "./Sidebar/Sidebar";
import "../styles/PlaylistsPage.css";

const PlaylistsPage = () => {
  const [playlists, setPlaylists] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    async function fetchData() {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          navigate('/connect-spotify');
          return;
        }
        setAuth(true);
        const profileData = await fetchSpotifyProfile();
        if (!profileData) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("verifier");
          localStorage.removeItem("spotify_token");
          navigate('/connect-spotify');
          return;
        }
        setProfile(profileData);

        const data = await fetchUserPlaylists();
        if (data?.items?.length > 0) {
          const spotifyFormatted = data.items.map((item) => ({
            id: item.id,
            name: item.name,
            link: item.external_urls?.spotify || '#',
            image: item.images && item.images.length > 0 ? item.images[0].url : null,
            listens: "0", // Placeholder
            likes: "0",
            comments: "0"
          }));
          setPlaylists(spotifyFormatted);
        } else {
          setPlaylists([]);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        if (err.message?.includes("401")) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("verifier");
          localStorage.removeItem("spotify_token");
          setAuth(false);
          navigate('/connect-spotify');
        } else {
          setError("Failed to fetch playlists");
        }
      }
    }
    fetchData();
  }, [setAuth, navigate]);

  return (
    <div className="playlists-page">
      <Sidebar
        user={profile ? {
          profilePicture: profile.images && profile.images.length > 0 ? profile.images[0].url : 'https://via.placeholder.com/150',
          name: profile.display_name || "User",
          numPlaylists: playlists.length.toString()
        } : {
          profilePicture: 'https://via.placeholder.com/150',
          name: "User",
          numPlaylists: "0"
        }}
        className="homepage-sidebar"
      />
      <div className="playlists-container">
        <div className="playlists-header">
          <h1 className="playlists-title">Your Playlists</h1>
          <div className="playlists-list">
            {error && <p className="error-message">{error}</p>}
            {playlists.length === 0 && !error ? (
              <p>No playlists found. Try reconnecting your Spotify account.</p>
            ) : (
              playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="playlist-item"
                  onDoubleClick={() => window.open(playlist.link, '_blank')}
                >
                  {playlist.image && (
                    <img src={playlist.image} alt={playlist.name} className="playlist-image" />
                  )}
                  <div className="playlist-info">
                    <span className="playlist-name">{playlist.name}</span>
                    <span className="playlist-stats">
                      {playlist.listens} Listens, {playlist.likes} Likes, {playlist.comments} Comments
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {error && (
          <div className="error-section">
            <p className="error-message">{error}</p>
            <button
              onClick={() => {
                localStorage.removeItem("access_token");
                localStorage.removeItem("verifier");
                localStorage.removeItem("spotify_token");
                redirectToAuthCodeFlow();
              }}
              className="spotify-button"
            >
              Reconnect Spotify
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistsPage;