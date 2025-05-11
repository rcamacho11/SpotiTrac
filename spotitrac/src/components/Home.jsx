// src/components/Home.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
  redirectToAuthCodeFlow,
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchPlaylistTracks
} from '../services/spotifyAuth';
import { AuthContext } from '../contexts/AuthContext';
import "../styles/Home.css";
import Sidebar from "./Sidebar/Sidebar"; // Updated path
import Toolbar from "./Toolbar/Toolbar"; // Updated path
import TopFriends from "./TopFriends/TopFriends"; // Updated path
import MostData from "./MostData/MostData"; // Updated path
import TopPlaylists from "./TopPlaylists/TopPlaylists"; // Updated path

const Home = () => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({});
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const hasRun = useRef(false);

  const friendsData = [
    { name: "user123", pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg", listens: "57" },
    { name: "bananaluvr", pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg", listens: "23"},
    { name: "rollingbun", pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg", listens: "15"},
    { name: "flrre01", pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg", listens: "7"},
    { name: "juwelia", pfp: "https://random.dog/851f1e84-d904-4f79-9cf6-bdf286780a05.jpg", listens: "2"},
  ];

  const mostData = {
    mostSongLikes: { name: "user123", pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg", count: "5" },
    mostSongComments: { name: "bananaluvr", pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg", count: "2" },
    mostPlaylistComments: { name: "rollingbun", pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg", count: "2" },
    mostPlaylistLikes: { name: "flrre01", pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg", count: "3" },
  };

  const playlistsData = [
    { name: "Winter Playlist", listens: "57", likes: "3", comments: "3"},
    { name: "Spring Playlist", listens: "20", likes: "2", comments: "1"},
    { name: "Summer Playlist", listens: "12", likes: "1", comments: "0"},
    { name: "Fall Playlist", listens: "7", likes: "1", comments: "0"},
    { name: "Study Playlist", listens: "2", likes: "1", comments: "0"},
  ];

  const defaultUser = {
    profilePicture: "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
    name: "jas123",
    email: "rider@example.com",
    numPlaylists: "40",
    numFollowers: "36",
    numFollowing: "36",
    topPlaylist: "Spring Playlist",
    numListens: "28"
  };

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    async function handleAuth() {
      console.log("Starting handleAuth...");
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      try {
        if (code) {
          console.log("Authorization code found:", code);
          const token = await getAccessToken(code);
          console.log("Access token:", token);
          if (token) {
            localStorage.setItem("access_token", token);
            localStorage.setItem('spotify_token', 'spotify-auth-token');
            setAuth(true);
            window.history.replaceState({}, document.title, "/home");
            console.log("Fetching profile...");
            const profileData = await fetchSpotifyProfile();
            console.log("Profile data:", profileData);
            if (!profileData) {
              throw new Error("Failed to fetch profile, possible invalid token");
            }
            setProfile(profileData);
            console.log("Fetching playlists...");
            await handleFetchSpotifyPlaylists();
          } else {
            throw new Error("No access token received");
          }
        } else {
          const token = localStorage.getItem("access_token");
          console.log("Stored access token:", token);
          if (token) {
            setAuth(true);
            console.log("Fetching profile with stored token...");
            const profileData = await fetchSpotifyProfile();
            console.log("Profile data:", profileData);
            if (!profileData) {
              console.log("Invalid token detected, clearing and redirecting...");
              localStorage.removeItem("access_token");
              localStorage.removeItem("verifier");
              localStorage.removeItem("spotify_token");
              navigate('/connect-spotify');
              return;
            }
            setProfile(profileData);
            console.log("Fetching playlists with stored token...");
            await handleFetchSpotifyPlaylists();
          } else {
            console.log("No token found, redirecting to Spotify login...");
            navigate('/connect-spotify');
          }
        }
      } catch (err) {
        console.error("Error in handleAuth:", err);
        setError(err.message || "Failed to authenticate with Spotify");
        navigate('/connect-spotify');
      }
    }
    handleAuth();
  }, [setAuth, navigate]);

  const handleFetchSpotifyPlaylists = async () => {
    try {
      console.log("Fetching user playlists...");
      const data = await fetchUserPlaylists();
      console.log("Playlists data:", data);
      if (data?.items?.length > 0) {
        const spotifyFormatted = data.items.map((item) => ({
          id: item.id,
          title: item.name,
          link: item.external_urls?.spotify || '#',
          image: item.images && item.images.length > 0 ? item.images[0].url : null
        }));
        console.log("Formatted playlists:", spotifyFormatted);
        setPlaylists(spotifyFormatted);
      } else {
        console.log("No playlists found or empty response");
        setPlaylists([]);
      }
    } catch (err) {
      console.error("Error fetching playlists:", err);
      if (err.message?.includes("401")) {
        console.log("Invalid token detected in playlists fetch, clearing and redirecting...");
        localStorage.removeItem("access_token");
        localStorage.removeItem("verifier");
        localStorage.removeItem("spotify_token");
        navigate('/connect-spotify');
      } else {
        setError("Failed to fetch playlists");
      }
    }
  };

  const handleSelectPlaylist = async (playlist, index) => {
    try {
      console.log("Selecting playlist:", playlist.title);
      setSelectedIndex(index);
      const data = await fetchPlaylistTracks(playlist.id);
      console.log("Playlist tracks data:", data);
      if (data?.items) {
        const formattedTracks = data.items.map((trackItem, idx) => {
          const id = `${playlist.id}-${idx}`;
          const link = trackItem.track?.external_urls?.spotify || '';
          return { id, link, title: trackItem.track?.name || 'Unknown', artist: trackItem.track?.artists?.[0]?.name || 'Unknown' };
        });
        console.log("Formatted tracks:", formattedTracks);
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
            showReplyBoxes: {}
          };
        });
        setSongFeedback(feedbackInit);
      } else {
        console.log("No tracks found for playlist");
        setTracks([]);
      }
    } catch (err) {
      console.error("Error fetching playlist tracks:", err);
      if (err.message?.includes("401")) {
        console.log("Invalid token detected in tracks fetch, clearing and redirecting...");
        localStorage.removeItem("access_token");
        localStorage.removeItem("verifier");
        localStorage.removeItem("spotify_token");
        navigate('/connect-spotify');
      } else {
        setError("Failed to fetch playlist tracks");
      }
    }
  };

  const handleLike = (trackId) => {
    console.log("Liking track:", trackId);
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
    console.log("Disliking track:", trackId);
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
    console.log("Comment input changed for track:", trackId, value);
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: { ...prev[trackId], currentComment: value }
    }));
  };

  const handlePostComment = (trackId) => {
    console.log("Posting comment for track:", trackId);
    const trimmed = songFeedback[trackId]?.currentComment?.trim();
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

  return (
    <div className="home-page">
      <Toolbar />

      <Sidebar 
        user={profile ? {
          profilePicture: profile.images && profile.images.length > 0 ? profile.images[0].url : defaultUser.profilePicture,
          name: profile.display_name || defaultUser.name,
          email: profile.email || defaultUser.email,
          numPlaylists: playlists.length.toString() || defaultUser.numPlaylists,
          numFollowers: profile.followers?.total?.toString() || defaultUser.numFollowers,
          numFollowing: defaultUser.numFollowing,
          topPlaylist: playlists[0]?.title || defaultUser.topPlaylist,
          numListens: defaultUser.numListens
        } : defaultUser}
        className="homepage-sidebar"
        style={{ top: '150px', left: '20px' }}
      />

      <div className="content-container">
        <TopFriends
          friends={friendsData}
          className="homepage-top-friends"
          style={{ marginTop: '20px', marginLeft: '20px' }}
        />

        <MostData 
          mostSongLikes={mostData.mostSongLikes}
          mostSongComments={mostData.mostSongComments}
          mostPlaylistLikes={mostData.mostPlaylistLikes}
          mostPlaylistComments={mostData.mostPlaylistComments}
          className="homepage-most-data"
          style={{ marginTop: '20px', marginLeft: '20px' }}
        />

        <TopPlaylists 
          playlists={playlistsData}
          className="homepage-top-playlists"
          style={{ marginTop: '20px', marginLeft: '20px' }}
        />

        {/* Debug Section */}
        <div style={{ marginTop: '40px', width: '100%', maxWidth: '600px' }}>
          {error ? (
            <div>
              <p>Error: {error}</p>
              <button
                onClick={() => {
                  localStorage.removeItem("access_token");
                  localStorage.removeItem("verifier");
                  localStorage.removeItem("spotify_token");
                  redirectToAuthCodeFlow();
                }}
                style={{
                  backgroundColor: '#1DB954',
                  color: 'white',
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '30px',
                  cursor: 'pointer'
                }}
              >
                Reconnect Spotify
              </button>
            </div>
          ) : !profile ? (
            <p>Loading Spotify profile...</p>
          ) : (
            <div>
              <h2>Welcome, {profile.display_name || "User"}!</h2>
              <p>Email: {profile.email || "N/A"}</p>
              <img
                src={profile.images && profile.images.length > 0 ? profile.images[0].url : "https://via.placeholder.com/150"}
                alt="Profile"
                style={{ width: '100px', height: '100px', borderRadius: '50%' }}
              />
            </div>
          )}
        </div>

        {/* Spotify Playlists */}
        <div style={{ marginTop: '20px', width: '100%', maxWidth: '600px' }}>
          <h2>Your Spotify Playlists</h2>
          {playlists.length === 0 ? (
            <p>No playlists found. Try reconnecting your Spotify account.</p>
          ) : (
            playlists.map((playlist, index) => (
              <div
                key={playlist.id}
                onClick={() => handleSelectPlaylist(playlist, index)}
                onDoubleClick={() => window.open(playlist.link, '_blank')}
                style={{
                  backgroundColor: selectedIndex === index ? '#ffd768' : '#f7c948',
                  padding: '20px',
                  borderRadius: '10px',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  border: selectedIndex === index ? '2px solid black' : 'none'
                }}
              >
                {playlist.image && (
                  <img
                    src={playlist.image}
                    alt="Playlist Cover"
                    style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }}
                  />
                )}
                <span>{playlist.title}</span>
              </div>
            ))
          )}
        </div>

        {/* Tracks List */}
        {selectedIndex !== null && tracks.length > 0 && (
          <div style={{ marginTop: '20px', width: '100%', maxWidth: '600px' }}>
            <h3>Songs in "{playlists[selectedIndex].title}"</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {tracks.map((track) => (
                <li key={track.id} style={{ marginBottom: '20px' }}>
                  <div>{track.title} by {track.artist}</div>
                  {track.link && (
                    <iframe
                      src={`https://open.spotify.com/embed/track/${track.link.split('/track/')[1]?.split('?')[0]}`}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      title={`Spotify player for ${track.title}`}
                      style={{ borderRadius: '12px', marginTop: '8px' }}
                    ></iframe>
                  )}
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
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handlePostComment(track.id);
                        }
                      }}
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
                  {songFeedback[track.id]?.comments?.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>Comments:</strong>
                      <ul style={{ paddingLeft: '20px' }}>
                        {songFeedback[track.id].comments.map((comment, idx) => (
                          <li key={idx} style={{ marginTop: '5px' }}>
                            {comment.text}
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