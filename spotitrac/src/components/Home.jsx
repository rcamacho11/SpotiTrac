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
  const [songFeedback, setSongFeedback] = useState({});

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

  const handleFetchSpotifyPlaylists = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You are not logged in with Spotify.');
      return;
    }

    const data = await fetchUserPlaylists(token);

    if (data && data.items && data.items.length > 0) {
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
      alert('No playlists found or error fetching playlists.');
    }
  };

  const handleSelectPlaylist = async (playlist, index) => {
    setSelectedIndex(index);
    const data = await fetchPlaylistTracks(playlist.id);

    if (data && data.items) {
      const formattedTracks = data.items.map((trackItem, idx) => {
        const id = `${playlist.id}-${idx}`;
        return {
          id,
          name: trackItem.track.name,
          artist: trackItem.track.artists.map((a) => a.name).join(', '),
          link: trackItem.track.external_urls.spotify,
          image: trackItem.track.album.images?.[0]?.url || null
        };
      });
      setTracks(formattedTracks);

      const feedbackInit = {};
      formattedTracks.forEach(track => {
        feedbackInit[track.id] = {
          like: false,
          dislike: false,
          likes: 0,
          dislikes: 0,
          comments: [],
          currentComment: '',
          replyInputs: {},
          viewed: false // 🆕 mark as not viewed initially
        };
      });
      setSongFeedback(feedbackInit);
    } else {
      setTracks([]);
    }
  };

  const handleLike = (trackId) => {
    setSongFeedback(prev => {
      const prevFeedback = prev[trackId];
      const isLiked = prevFeedback.like;
      const isDisliked = prevFeedback.dislike;

      let newLikes = prevFeedback.likes;
      let newDislikes = prevFeedback.dislikes;

      if (isLiked) {
        newLikes -= 1;
      } else {
        newLikes += 1;
        if (isDisliked) {
          newDislikes -= 1;
        }
      }

      return {
        ...prev,
        [trackId]: {
          ...prevFeedback,
          like: !isLiked,
          dislike: false,
          likes: newLikes,
          dislikes: newDislikes
        }
      };
    });
  };

  const handleDislike = (trackId) => {
    setSongFeedback(prev => {
      const prevFeedback = prev[trackId];
      const isDisliked = prevFeedback.dislike;
      const isLiked = prevFeedback.like;

      let newLikes = prevFeedback.likes;
      let newDislikes = prevFeedback.dislikes;

      if (isDisliked) {
        newDislikes -= 1;
      } else {
        newDislikes += 1;
        if (isLiked) {
          newLikes -= 1;
        }
      }

      return {
        ...prev,
        [trackId]: {
          ...prevFeedback,
          dislike: !isDisliked,
          like: false,
          likes: newLikes,
          dislikes: newDislikes
        }
      };
    });
  };

  const handleCommentInputChange = (trackId, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        currentComment: value
      }
    }));
  };

  const handlePostComment = (trackId) => {
    const trimmed = songFeedback[trackId].currentComment.trim();
    if (trimmed === '') return;

    const newComment = { text: trimmed, replies: [] };

    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        comments: [...prev[trackId].comments, newComment],
        currentComment: ''
      }
    }));
  };

  const handleReplyInputChange = (trackId, commentIdx, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        replyInputs: {
          ...prev[trackId].replyInputs,
          [commentIdx]: value
        }
      }
    }));
  };

  const handlePostReply = (trackId, commentIdx) => {
    const replyText = (songFeedback[trackId].replyInputs?.[commentIdx] || '').trim();
    if (replyText === '') return;

    const updatedComments = [...songFeedback[trackId].comments];
    updatedComments[commentIdx] = {
      ...updatedComments[commentIdx],
      replies: [...updatedComments[commentIdx].replies, replyText]
    };

    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        comments: updatedComments,
        replyInputs: {
          ...prev[trackId].replyInputs,
          [commentIdx]: ''
        }
      }
    }));
  };

  const handleSongClick = (trackId) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        viewed: true // 🆕 mark as viewed when clicked
      }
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
            {profile.images?.[0]?.url && (
              <img
                src={profile.images[0].url}
                alt="Profile"
                width="150"
                style={{ borderRadius: '50%', marginTop: '10px' }}
              />
            )}
            <p>Email: {profile.email || 'Not available'}</p>
            {profile.external_urls?.spotify && (
              <p>
                Spotify Profile:{' '}
                <a href={profile.external_urls.spotify} target="_blank" rel="noreferrer">
                  {profile.external_urls.spotify}
                </a>
              </p>
            )}
          </div>
        )}

        {profile && (
          <button onClick={handleFetchSpotifyPlaylists} style={{ marginTop: '1rem' }}>
            Load My Spotify Playlists
          </button>
        )}
      </div>

      <div className="main-content">
        {playlists.map((playlist, index) => (
          <div
            key={`playlist-${index}`}
            className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => handleSelectPlaylist(playlist, index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            {playlist.image && (
              <img
                src={playlist.image}
                alt="Playlist Cover"
                style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }}
              />
            )}
            <span>{playlist.title}</span>
          </div>
        ))}

        {selectedIndex !== null && tracks.length > 0 && (
          <div className="tracks-list">
            <h3>Songs in "{playlists[selectedIndex].title}"</h3>
            <ul>
              {tracks.map((track) => (
                <li key={track.id} style={{ marginBottom: '25px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      cursor: 'pointer'
                    }}
                    onClick={() => handleSongClick(track.id)}
                  >
                    {track.image && (
                      <img
                        src={track.image}
                        alt="Song Cover"
                        style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                    )}
                      <a
                        href={track.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => handleSongClick(track.id)} // ✅ trigger viewed state
                      >
                        {track.name} - {track.artist}
                      </a>

                    <span style={{ marginLeft: 'auto', fontSize: '20px' }}>
                      {songFeedback[track.id]?.viewed ? (
                        <span style={{ color: '#4a90e2' }}>✔️</span>
                      ) : (
                        <span style={{ color: '#ccc' }}>✔️</span>
                      )}
                    </span>
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      onClick={() => handleLike(track.id)}
                      style={{
                        backgroundColor: songFeedback[track.id]?.like ? '#1DB954' : '#e0e0e0',
                        padding: '5px 10px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      👍 Like
                    </button>
                    <span>{songFeedback[track.id]?.likes || 0}</span>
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
                    <span>{songFeedback[track.id]?.dislikes || 0}</span>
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
                  {songFeedback[track.id]?.comments.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>Comments:</strong>
                      <ul style={{ paddingLeft: '20px' }}>
                        {songFeedback[track.id].comments.map((comment, idx) => (
                          <li key={idx} style={{ marginTop: '5px' }}>
                            {comment.text}
                            <div style={{ marginTop: '5px', display: 'flex', gap: '6px' }}>
                              <input
                                type="text"
                                placeholder="Write a reply..."
                                value={songFeedback[track.id]?.replyInputs?.[idx] || ''}
                                onChange={(e) =>
                                  handleReplyInputChange(track.id, idx, e.target.value)
                                }
                                style={{
                                  width: '100%',
                                  maxWidth: '250px',
                                  padding: '4px',
                                  borderRadius: '4px',
                                  border: '1px solid #ccc'
                                }}
                              />
                              <button
                                onClick={() => handlePostReply(track.id, idx)}
                                style={{
                                  padding: '4px 10px',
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
                            {comment.replies.length > 0 && (
                              <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                                {comment.replies.map((reply, ridx) => (
                                  <li key={ridx} style={{ marginTop: '4px' }}>
                                    {reply}
                                  </li>
                                ))}
                              </ul>
                            )}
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
