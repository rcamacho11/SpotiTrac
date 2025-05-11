// src/components/SongsPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchPlaylistTracks } from '../services/spotifyAuth';
import Sidebar from "../components/Sidebar/Sidebar";
import "./SongsPage.css";

const SongsPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({});
  const [error, setError] = useState(null);
  const hasRun = useRef(false);

  const currentUser = {
    profilePicture: "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
    name: "jas123",
    email: "rider@example.com",
    numPlaylists: "40",
    numFollowers: "36",
    numFollowing: "36",
    topPlaylist: "Spring Playlist",
    numListens: "28",
  };

  useEffect(() => {
    if (!state) {
      navigate('/playlists');
      return;
    }

    if (hasRun.current) return;
    hasRun.current = true;

    async function fetchTracks() {
      try {
        console.log("Fetching playlist tracks for:", state.playlistName);
        const data = await fetchPlaylistTracks(state.playlistData.id);
        console.log("Playlist tracks data:", data);
        if (data?.items) {
          const formattedTracks = data.items.map((trackItem, idx) => {
            const id = `${state.playlistData.id}-${idx}`;
            const link = trackItem.track?.external_urls?.spotify || '';
            return {
              id,
              link,
              songName: trackItem.track?.name || 'Unknown',
              songArtist: trackItem.track?.artists?.[0]?.name || 'Unknown',
              songListens: "0", // Placeholder
              songLikes: "0",
              songComments: "0"
            };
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
          console.log("Invalid token detected, clearing and redirecting...");
          localStorage.removeItem("access_token");
          localStorage.removeItem("verifier");
          localStorage.removeItem("spotify_token");
          navigate('/connect-spotify');
        } else {
          setError("Failed to fetch playlist tracks");
        }
      }
    }
    fetchTracks();
  }, [navigate, state]);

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

  if (!state) return null;

  const { playlistName } = state;

  return (
    <div className="songs-page">
      <Sidebar user={currentUser} className="homepage-sidebar" />
      <div className="songs-container">
        <div className="songs-header">
          <h1 className="songs-title">{playlistName}</h1>
          {error && <p className="error-message">{error}</p>}
          <div className="songs-list">
            {tracks.length === 0 && !error ? (
              <p>No songs found in this playlist.</p>
            ) : (
              tracks.map((song, index) => (
                <React.Fragment key={index}>
                  <div className="songs-item">
                    <div className="songs-number">{index + 1}</div>
                    <div className="songs-name">{song.songName}</div>
                    <div className="songs-artist">{song.songArtist}</div>
                    <div className="songs-listens">{song.songListens} Listens</div>
                    <div className="songs-likes">{song.songLikes} Likes</div>
                    <div className="songs-comments">{song.songComments} Comments</div>
                  </div>
                  {song.link && (
                    <iframe
                      src={`https://open.spotify.com/embed/track/${song.link.split('/track/')[1]?.split('?')[0]}`}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      title={`Spotify player for ${song.songName}`}
                      className="songs-player"
                    ></iframe>
                  )}
                  <div className="feedback-container">
                    <button
                      onClick={() => handleLike(song.id)}
                      className={`feedback-button ${songFeedback[song.id]?.like ? 'liked' : ''}`}
                    >
                      👍 Like
                    </button>
                    <span>{songFeedback[song.id]?.likes || 0}</span>
                    <button
                      onClick={() => handleDislike(song.id)}
                      className={`feedback-button ${songFeedback[song.id]?.dislike ? 'disliked' : ''}`}
                    >
                      👎 Dislike
                    </button>
                    <span>{songFeedback[song.id]?.dislikes || 0}</span>
                  </div>
                  <div className="comment-container">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={songFeedback[song.id]?.currentComment || ''}
                      onChange={(e) => handleCommentInputChange(song.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handlePostComment(song.id);
                        }
                      }}
                      className="comment-input"
                    />
                    <button
                      onClick={() => handlePostComment(song.id)}
                      className="comment-button"
                    >
                      Post
                    </button>
                  </div>
                  {songFeedback[song.id]?.comments?.length > 0 && (
                    <div className="comments-section">
                      <strong>Comments:</strong>
                      <ul>
                        {songFeedback[song.id].comments.map((comment, idx) => (
                          <li key={idx}>{comment.text}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="songs-divider"></div>
                </React.Fragment>
              ))
            )}
          </div>
          <button
            onClick={() => navigate('/playlists')}
            className="back-button"
          >
            ← Back to Playlists
          </button>
        </div>
      </div>
    </div>
  );
};

export default SongsPage;