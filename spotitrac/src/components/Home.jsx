// src/components/Home.jsx
import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import {
  redirectToAuthCodeFlow,
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchFollowingArtists
} from '../services/spotifyAuth';
import { AuthContext } from '../contexts/AuthContext';
import Sidebar from "./Sidebar/Sidebar";
import "../styles/Home.css";
import axios from 'axios';


const Home = () => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [friends, setFriends] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    async function handleAuth() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");

  try {
    if (code) {
      const tokenData = await getAccessToken(code);
      if (tokenData) {
        const { access_token, refresh_token, expires_in } = tokenData;

        // Store tokens in localStorage if needed
        localStorage.setItem("access_token", access_token);
        localStorage.setItem("spotify_token", "spotify-auth-token");
        setAuth(true);
        window.history.replaceState({}, document.title, "/home");

        // Send tokens to backend
        const jwtToken = localStorage.getItem("jwt_token"); // Ensure you have stored JWT after login
        await axios.post(
          'http://127.0.0.1:5000/auth/spotify/token',
          {
            access_token,
            refresh_token,
            expires_in
          },
          {
            headers: {
              Authorization: `Bearer ${jwtToken}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const profileData = await fetchSpotifyProfile();
        if (!profileData) {
          throw new Error("Failed to fetch profile, possible invalid token");
        }
        setProfile(profileData);
        await fetchPlaylists();
        await fetchFriends();
      } else {
        throw new Error("No access token received");
      }
    } else {
      // Existing token handling logic
    }
  } catch (err) {
    console.error("Error in handleAuth:", err);
    setError(err.message || "Failed to authenticate with Spotify");
    navigate('/connect-spotify');
  }
}

    async function fetchPlaylists() {
      try {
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
          })).sort((a, b) => b.name.localeCompare(a.name)).slice(0, 5); // Top 5 by name
          setPlaylists(spotifyFormatted);
        } else {
          setPlaylists([]);
        }
      } catch (err) {
        console.error("Error fetching playlists:", err);
        setError("Failed to fetch playlists");
      }
    }

    async function fetchFriends() {
      try {
        const data = await fetchFollowingArtists();
        if (data?.artists?.items?.length > 0) {
          const formattedFriends = data.artists.items.map((artist) => ({
            name: artist.name,
            pfp: artist.images && artist.images.length > 0 ? artist.images[0].url : 'https://via.placeholder.com/50',
            listens: "0" // Placeholder
          })).slice(0, 5); // Top 5 artists
          setFriends(formattedFriends);
        } else {
          setFriends([]);
        }
      } catch (err) {
        console.error("Error fetching friends:", err);
        setError("Failed to fetch friends");
      }
    }

    handleAuth();
  }, [setAuth, navigate]);

  const handlePlaylistClick = () => {
    navigate('/playlists');
  };

  return (
    <div className="home-page">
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
      <div className="content-container">
        <div className="home-section">
          <h2>Your Friends</h2>
          <div className="friends-list">
            {friends.length === 0 ? (
              <p>No friends found.</p>
            ) : (
              friends.map((friend, index) => (
                <div key={index} className="friend-item">
                  <img src={friend.pfp} alt={friend.name} className="friend-pfp" />
                  <div className="friend-info">
                    <span className="friend-name">{friend.name}</span>
                    <span className="friend-listens">{friend.listens} Listens</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="home-section">
          <h2>Top Playlists</h2>
          <div className="playlists-list">
            {playlists.length === 0 ? (
              <p>No playlists found. Try reconnecting your Spotify account.</p>
            ) : (
              playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="playlist-item"
                  onClick={handlePlaylistClick}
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

export default Home;