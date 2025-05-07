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

  const topFriends = [
    { username: 'user123', listens: 57, image: 'https://via.placeholder.com/50' },
    { username: 'bananaluvr', listens: 23, image: 'https://via.placeholder.com/50' },
    { username: 'rollingbun', listens: 15, image: 'https://via.placeholder.com/50' },
    { username: 'firre01', listens: 7, image: 'https://via.placeholder.com/50' },
    { username: 'juwelia', listens: 2, image: 'https://via.placeholder.com/50' },
  ];

  const activityStats = [
    {
      title: 'Most Song Likes',
      user: 'user123',
      count: '5 Songs Liked',
      image: 'https://via.placeholder.com/40'
    },
    {
      title: 'Most Song Comments',
      user: 'trainspotter',
      count: '2 Songs Commented',
      image: 'https://via.placeholder.com/40'
    },
    {
      title: 'Most Playlist Comments',
      user: 'bananaluvr',
      count: '2 Playlists Commented',
      image: 'https://via.placeholder.com/40'
    },
    {
      title: 'Most Playlist Likes',
      user: 'firre01',
      count: '3 Playlists Liked',
      image: 'https://via.placeholder.com/40'
    }
  ];

  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const token = await getAccessToken(code);
        localStorage.setItem("token", token);
        setAuth(true);
        const profileData = await fetchSpotifyProfile(token);
        console.log('Fetched profile data:', profileData);
        setProfile(profileData);
        await handleFetchSpotifyPlaylists();
      } else {
        const token = localStorage.getItem("access_token");
        if (token) {
          setAuth(true);
          const profileData = await fetchSpotifyProfile();
          console.log('Fetched profile data:', profileData);
          setProfile(profileData);
          await handleFetchSpotifyPlaylists();
        }
      }
    }
    handleAuth();
  }, [setAuth]);

  const handleFetchSpotifyPlaylists = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.error('No access token found.');
      return;
    }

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

  const handleSelectPlaylist = async (playlist, index) => {
    setSelectedIndex(index);
    const data = await fetchPlaylistTracks(playlist.id);
    if (data?.items) {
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
          viewed: false
        };
      });
      setSongFeedback(feedbackInit);
    } else {
      setTracks([]);
    }
  };

  const handleLike = (trackId) => {
    setSongFeedback(prev => {
      const fb = prev[trackId];
      const isLiked = fb.like;
      const isDisliked = fb.dislike;
      return {
        ...prev,
        [trackId]: {
          ...fb,
          like: !isLiked,
          dislike: false,
          likes: isLiked ? fb.likes - 1 : fb.likes + 1,
          dislikes: isDisliked ? fb.dislikes - 1 : fb.dislikes
        }
      };
    });
  };

  const handleDislike = (trackId) => {
    setSongFeedback(prev => {
      const fb = prev[trackId];
      const isDisliked = fb.dislike;
      const isLiked = fb.like;
      return {
        ...prev,
        [trackId]: {
          ...fb,
          dislike: !isDisliked,
          like: false,
          dislikes: isDisliked ? fb.dislikes - 1 : fb.dislikes + 1,
          likes: isLiked ? fb.likes - 1 : fb.likes
        }
      };
    });
  };

  const handleCommentInputChange = (trackId, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: { ...prev[trackId], currentComment: value }
    }));
  };

  const handlePostComment = (trackId) => {
    const trimmed = songFeedback[trackId].currentComment.trim();
    if (!trimmed) return;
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
        replyInputs: { ...prev[trackId].replyInputs, [commentIdx]: value }
      }
    }));
  };

  const handlePostReply = (trackId, commentIdx) => {
    const replyText = (songFeedback[trackId].replyInputs?.[commentIdx] || '').trim();
    if (!replyText) return;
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
        replyInputs: { ...prev[trackId].replyInputs, [commentIdx]: '' }
      }
    }));
  };

  const handleSongClick = (trackId) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: { ...prev[trackId], viewed: true }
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
              <a
                href={profile.external_urls?.spotify}
                target="_blank"
                rel="noreferrer"
                title="Go to your Spotify profile"
              >
                <img
                  src={
                    profile.images && profile.images.length > 0
                      ? profile.images[0].url
                      : 'https://via.placeholder.com/150?text=Profile'
                  }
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
        {/* Top Friends + Stats */}
        <div className="social-stats" style={{ marginBottom: '30px' }}>
          <div className="top-friends" style={{
            background: 'black',
            borderRadius: '15px',
            padding: '15px',
            color: 'white',
            marginBottom: '20px'
          }}>
            <h2 style={{ marginBottom: '10px' }}>Top Friends</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {topFriends.map((friend, idx) => (
                <div key={idx} style={{ textAlign: 'center' }}>
                  <img
                    src={friend.image}
                    alt={friend.username}
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      marginBottom: '5px'
                    }}
                  />
                  <div style={{ fontSize: '12px' }}>{friend.username}</div>
                  <div style={{ fontSize: '10px' }}>{friend.listens} Listens</div>
                </div>
              ))}
              <div style={{ marginLeft: 'auto', cursor: 'pointer', fontSize: '12px' }}>
                See All →
              </div>
            </div>
          </div>

          <div className="activity-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '15px'
          }}>
            {activityStats.map((stat, idx) => (
              <div key={idx} style={{
                background: '#f0f0f0',
                borderRadius: '10px',
                padding: '10px',
                textAlign: 'center'
              }}>
                <h4 style={{ fontSize: '14px', marginBottom: '5px' }}>{stat.title}</h4>
                <img
                  src={stat.image}
                  alt={stat.user}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    marginBottom: '5px'
                  }}
                />
                <div style={{ fontSize: '12px' }}>{stat.user}</div>
                <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{stat.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Playlist Cards */}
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
              <img
                src={playlist.image}
                alt="Playlist Cover"
                style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }}
              />
            )}
            <span>{playlist.title}</span>
          </div>
        ))}

        {/* Tracks + Comments */}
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
                      onClick={() => handleSongClick(track.id)}
                    >
                      {track.name} - {track.artist}
                    </a>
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
