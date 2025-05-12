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
  const [songFeedback, setSongFeedback] = useState({});

  // Sample data for top friends
  const topFriends = [
    { username: 'user123', listens: 57, image: 'https://placehold.co/50x50' },
    { username: 'bananaluvr', listens: 23, image: 'https://placehold.co/50x50' },
    { username: 'rollingbun', listens: 15, image: 'https://placehold.co/50x50' },
    { username: 'firre01', listens: 7, image: 'https://placehold.co/50x50' },
    { username: 'juwelia', listens: 2, image: 'https://placehold.co/50x50' },
  ];

  // Handle Spotify authentication on component mount
  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (code) {
        const token = await getAccessToken(code);
        localStorage.setItem("access_token", token);
        setAuth(true);
        window.history.replaceState({}, document.title, "/home");
        const profileData = await fetchSpotifyProfile();
        setProfile(profileData);
        await handleFetchSpotifyPlaylists();
      } else {
        const token = localStorage.getItem("access_token");
        if (token) {
          setAuth(true);
          const profileData = await fetchSpotifyProfile();
          setProfile(profileData);
          await handleFetchSpotifyPlaylists();
        }
      }
    }
    handleAuth();
  }, [setAuth]);

  // Fetch user's Spotify playlists
  const handleFetchSpotifyPlaylists = async () => {
    const data = await fetchUserPlaylists();
    if (data?.items?.length > 0) {
      const spotifyFormatted = data.items.map((item) => ({
        id: item.id,
        title: item.name,
        link: item.external_urls?.spotify || '#',
        image: item.images?.[0]?.url || null
      }));
      setPlaylists(spotifyFormatted);
      setSelectedIndex(null);
      setTracks([]);
      setSongFeedback({});
    } else {
      console.error('No playlists found or error fetching playlists.');
    }
  };

  // Refresh Spotify access token when it expires
  const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      console.error("No refresh token found.");
      return null;
    }
    try {
      const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: "your-client-id", // Replace with your Spotify client ID
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("access_token", data.access_token);
        if (data.refresh_token) {
          localStorage.setItem("refresh_token", data.refresh_token);
        }
        return data.access_token;
      }
      console.error("Token refresh failed:", data);
      return null;
    } catch (error) {
      console.error("Error refreshing token:", error);
      return null;
    }
  };

  // Handle playlist selection and fetch tracks
  const handleSelectPlaylist = async (playlist, index) => {
    setSelectedIndex(index);
    const data = await fetchPlaylistTracks(playlist.id);
    if (data?.items) {
      const formattedTracks = data.items.map((trackItem) => {
        const track = trackItem.track;
        return {
          spotify_id: track.id,
          name: track.name,
          artists: track.artists.map(artist => artist.name).join(', '),
          album: track.album.name,
          duration: track.duration_ms / 1000,
          link: track.external_urls.spotify
        };
      });

      let token = localStorage.getItem('token');
      if (!token) {
        console.error('No JWT token found. Please log in.');
        setTracks(formattedTracks);
        setSongFeedback({});
        return;
      }

      const tracksToSend = formattedTracks.map(track => ({
        spotify_id: track.spotify_id,
        title: track.name,
        artist: track.artists,
        album: track.album,
        duration: track.duration
      }));

      try {
        let response = await fetch('http://localhost:5000/sync_and_get_feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ tracks: tracksToSend })
        });

        if (response.status === 401) {
          token = await refreshAccessToken();
          if (token) {
            response = await fetch('http://localhost:5000/sync_and_get_feedback', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ tracks: tracksToSend })
            });
          }
        }

        if (!response.ok) {
          console.error('Failed to sync and get feedback:', response.statusText);
          setTracks(formattedTracks);
          setSongFeedback({});
          return;
        }

        const feedbackData = await response.json();
        const tracksWithLocalId = formattedTracks.map(track => {
          const feedback = feedbackData.find(f => f.spotify_id === track.spotify_id);
          return { ...track, local_id: feedback ? feedback.local_id : null };
        });
        setTracks(tracksWithLocalId);

        const feedbackInit = {};
        feedbackData.forEach(item => {
          feedbackInit[item.spotify_id] = {
            like: item.user_liked,
            likes: item.likes,
            comments: item.comments.map(comment => ({ text: comment.content, replies: [] })),
            currentComment: '',
            replyInputs: {},
            showReplyBoxes: {}
          };
        });
        setSongFeedback(feedbackInit);
      } catch (error) {
        console.error('Error in handleSelectPlaylist:', error);
      }
    } else {
      setTracks([]);
      setSongFeedback({});
    }
  };

  // Handle liking a track
  const handleLike = async (spotifyId) => {
    const track = tracks.find(t => t.spotify_id === spotifyId);
    if (!track || !track.local_id) {
      console.error('Track or local ID not found.');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No JWT token found.');
      return;
    }
    const response = await fetch('http://localhost:5000/toggle_like', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ song_id: track.local_id })
    });
    if (!response.ok) {
      console.error('Failed to toggle like:', response.statusText);
      return;
    }
    const data = await response.json();
    setSongFeedback(prev => ({
      ...prev,
      [spotifyId]: {
        ...prev[spotifyId],
        like: data.action === 'liked',
        likes: data.total_likes
      }
    }));
  };

  // Handle posting a comment
  const handlePostComment = async (spotifyId) => {
    const track = tracks.find(t => t.spotify_id === spotifyId);
    if (!track || !track.local_id) {
      console.error('Track or local ID not found.');
      return;
    }
    const content = songFeedback[spotifyId].currentComment.trim();
    if (!content) return;
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No JWT token found.');
      return;
    }
    const response = await fetch('http://localhost:5000/post_comment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ song_id: track.local_id, content })
    });
    if (!response.ok) {
      console.error('Failed to post comment:', response.statusText);
      return;
    }
    const newComment = await response.json();
    setSongFeedback(prev => ({
      ...prev,
      [spotifyId]: {
        ...prev[spotifyId],
        comments: [...prev[spotifyId].comments, { text: newComment.content, replies: [] }],
        currentComment: ''
      }
    }));
  };

  // Handle comment input changes
  const handleCommentInputChange = (spotifyId, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [spotifyId]: { ...prev[spotifyId], currentComment: value }
    }));
  };

  return (
    <div className="home-wrapper">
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
            <div style={{ marginTop: '15px' }}>
              <a href={profile.external_urls?.spotify} target="_blank" rel="noreferrer" title="Go to your Spotify profile">
                <img
                  src={profile.images && profile.images.length > 0 ? profile.images[0].url : 'https://placehold.co/150x150'}
                  alt="Spotify Profile"
                  width="150"
                  height="150"
                  style={{ borderRadius: '50%', objectFit: 'cover', cursor: 'pointer' }}
                />
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="main-content">
        <div className="social-stats" style={{ marginBottom: '30px' }}>
          <div className="top-friends" style={{ background: 'black', borderRadius: '15px', padding: '15px', color: 'white', marginBottom: '20px' }}>
            <h2 style={{ marginBottom: '10px' }}>Top Friends</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {topFriends.map((friend, idx) => (
                <div key={idx} style={{ textAlign: 'center' }}>
                  <img src={friend.image} alt={friend.username} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', marginBottom: '5px' }} />
                  <div style={{ fontSize: '12px' }}>{friend.username}</div>
                  <div style={{ fontSize: '10px' }}>{friend.listens} Listens</div>
                </div>
              ))}
              <div style={{ marginLeft: 'auto', cursor: 'pointer', fontSize: '12px' }}>See All →</div>
            </div>
          </div>
        </div>

        {playlists.map((playlist, index) => (
          <div
            key={playlist.id}
            className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => handleSelectPlaylist(playlist, index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            {playlist.image && (
              <img src={playlist.image} alt="Playlist Cover" style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }} />
            )}
            <span>{playlist.title}</span>
          </div>
        ))}

        {selectedIndex !== null && tracks.length > 0 && (
          <div className="tracks-list">
            <h3>Songs in "{playlists[selectedIndex].title}"</h3>
            <ul>
              {tracks.map((track) => (
                <li key={track.spotify_id} style={{ marginBottom: '25px' }}>
                  {track.link && (
                    <iframe
                      src={`https://open.spotify.com/embed/track/${track.spotify_id}`}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      title={`Spotify player for ${track.name}`}
                      style={{ borderRadius: '12px', marginTop: '8px' }}
                    ></iframe>
                  )}
                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      onClick={() => handleLike(track.spotify_id)}
                      style={{
                        backgroundColor: songFeedback[track.spotify_id]?.like ? '#1DB954' : '#e0e0e0',
                        padding: '5px 10px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      👍 Like
                    </button>
                    <span>{songFeedback[track.spotify_id]?.likes || 0}</span>
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={songFeedback[track.spotify_id]?.currentComment || ''}
                      onChange={(e) => handleCommentInputChange(track.spotify_id, e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handlePostComment(track.spotify_id); }}
                      style={{ width: '100%', maxWidth: '300px', padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button
                      onClick={() => handlePostComment(track.spotify_id)}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '4px', backgroundColor: '#4a90e2', color: 'white', cursor: 'pointer' }}
                    >
                      Post
                    </button>
                  </div>
                  {songFeedback[track.spotify_id]?.comments.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>Comments:</strong>
                      <ul style={{ paddingLeft: '20px' }}>
                        {songFeedback[track.spotify_id].comments.map((comment, idx) => (
                          <li key={idx} style={{ marginTop: '5px' }}>{comment.text}</li>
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