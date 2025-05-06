// components/Home.jsx
import React, { useEffect, useState } from 'react';
import './Home.css';
import {
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchPlaylistTracks,
  redirectToAuthCodeFlow
} from '../services/spotifyAuth';

const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({}); // stores likes/dislikes/comments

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
        id: item.id,
        title: item.name,
        link: item.external_urls?.spotify || '#'
      }));
      setPlaylists(spotifyFormatted);
      setSelectedIndex(null);
      setTracks([]);
      setSongFeedback({}); // Reset feedback
    } else {
      alert('No playlists found or error fetching playlists.');
    }
  };

  // === Handle Selecting a Playlist ===
  const handleSelectPlaylist = async (playlist, index) => {
    setSelectedIndex(index);
    const data = await fetchPlaylistTracks(playlist.id);
    console.log("Fetched tracks:", data);

    if (data && data.items) {
      const formattedTracks = data.items.map((trackItem, idx) => {
        const id = `${playlist.id}-${idx}`; // Unique per playlist + song index
        return {
          id,
          name: trackItem.track.name,
          artist: trackItem.track.artists.map((a) => a.name).join(', '),
          link: trackItem.track.external_urls.spotify
        };
      });
      setTracks(formattedTracks);

      // Initialize feedback state for these tracks
      const feedbackInit = {};
      formattedTracks.forEach(track => {
        feedbackInit[track.id] = {
          like: false,
          dislike: false,
          comments: [],
          currentComment: '' // for the input field
        };
      });
      setSongFeedback(feedbackInit);
    } else {
      setTracks([]);
    }
  };

  // === Handle Like/Dislike ===
  const handleLike = (trackId) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        like: !prev[trackId].like,
        dislike: false
      }
    }));
  };

  const handleDislike = (trackId) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        dislike: !prev[trackId].dislike,
        like: false
      }
    }));
  };

  // === Handle Comment Input Change ===
  const handleCommentInputChange = (trackId, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        currentComment: value
      }
    }));
  };

  // === Handle Posting a Comment ===
  const handlePostComment = (trackId) => {
    const trimmed = songFeedback[trackId].currentComment.trim();
    if (trimmed === '') return;

    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        comments: [...prev[trackId].comments, trimmed],
        currentComment: '' // reset input field
      }
    }));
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
            onClick={() => handleSelectPlaylist(playlist, index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
          >
            {playlist.title}
          </div>
        ))}

        {/* === Tracks List === */}
        {selectedIndex !== null && tracks.length > 0 && (
          <div className="tracks-list">
            <h3>Songs in "{playlists[selectedIndex].title}"</h3>
            <ul>
              {tracks.map((track) => (
                <li key={track.id} style={{ marginBottom: '25px' }}>
                  <div>
                    <a href={track.link} target="_blank" rel="noreferrer">
                      {track.name} - {track.artist}
                    </a>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <button
                      onClick={() => handleLike(track.id)}
                      style={{
                        marginRight: '10px',
                        backgroundColor: songFeedback[track.id]?.like ? '#1DB954' : '#e0e0e0',
                        padding: '5px 10px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      👍 Like
                    </button>
                    <button
                      onClick={() => handleDislike(track.id)}
                      style={{
                        backgroundColor: songFeedback[track.id]?.dislike ? '#e74c3c' : '#e0e0e0',
                        padding: '5px 10px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      👎 Dislike
                    </button>
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={songFeedback[track.id]?.currentComment || ''}
                      onChange={(e) => handleCommentInputChange(track.id, e.target.value)}
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        padding: '6px',
                        borderRadius: '4px',
                        border: '1px solid #ccc'
                      }}
                    />
                    <button
                      onClick={() => handlePostComment(track.id)}
                      style={{
                        padding: '6px 12px',
                        border: 'none',
                        borderRadius: '4px',
                        backgroundColor: '#4a90e2',
                        color: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      Post
                    </button>
                  </div>
                  {/* Show comments */}
                  {songFeedback[track.id]?.comments.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>Comments:</strong>
                      <ul style={{ paddingLeft: '20px' }}>
                        {songFeedback[track.id].comments.map((comment, idx) => (
                          <li key={idx} style={{ marginTop: '5px' }}>
                            {comment}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
