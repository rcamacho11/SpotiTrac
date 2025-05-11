// src/components/Playlist.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/Playlists.css";

const Playlist = () => {
  const { playlistId } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentInput, setCommentInput] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Fetch playlist and tracks data
    const fetchPlaylistData = async () => {
      try {
        // First fetch playlist info
        const playlistResponse = await fetch(`http://localhost:5000/api/playlists/${playlistId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!playlistResponse.ok) {
          throw new Error("Failed to fetch playlist");
        }

        const playlistData = await playlistResponse.json();
        setPlaylist(playlistData);

        // Then fetch tracks for this playlist
        const tracksResponse = await fetch(`http://localhost:5000/api/playlists/${playlistId}/tracks`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!tracksResponse.ok) {
          throw new Error("Failed to fetch tracks");
        }

        const tracksData = await tracksResponse.json();
        setTracks(tracksData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching playlist data:", err);
        setError(err.message || "Failed to load playlist");
        setLoading(false);
      }
    };

    fetchPlaylistData();
  }, [playlistId, navigate]);

  const handleLike = async (trackId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tracks/${trackId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to like track");
      }

      // Update the tracks state with the updated like count
      setTracks(tracks.map(track => {
        if (track.id === trackId) {
          return { ...track, likes: track.likes + 1, liked: true };
        }
        return track;
      }));
    } catch (err) {
      console.error("Error liking track:", err);
      setError("Failed to like track. Please try again.");
    }
  };

  const handleUnlike = async (trackId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tracks/${trackId}/unlike`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to unlike track");
      }

      // Update the tracks state with the updated like count
      setTracks(tracks.map(track => {
        if (track.id === trackId) {
          return { ...track, likes: Math.max(0, track.likes - 1), liked: false };
        }
        return track;
      }));
    } catch (err) {
      console.error("Error unliking track:", err);
      setError("Failed to unlike track. Please try again.");
    }
  };

  const handleAddComment = async (trackId) => {
    if (!commentInput.trim()) return;

    try {
      const response = await fetch(`http://localhost:5000/api/tracks/${trackId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ content: commentInput })
      });

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      const newComment = await response.json();

      // Update the tracks state with the new comment
      setTracks(tracks.map(track => {
        if (track.id === trackId) {
          return {
            ...track,
            comments: [...(track.comments || []), newComment],
            commentCount: (track.commentCount || 0) + 1
          };
        }
        return track;
      }));

      setCommentInput("");
    } catch (err) {
      console.error("Error adding comment:", err);
      setError("Failed to add comment. Please try again.");
    }
  };

  const handleBackToHome = () => {
    navigate('/home');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading playlist...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button onClick={handleBackToHome} className="back-button">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="playlist-page">
      <header className="playlist-header">
        <button onClick={handleBackToHome} className="back-button">
          ← Back
        </button>
        
        {playlist && (
          <div className="playlist-info">
            {playlist.image && (
              <img src={playlist.image} alt={playlist.name} className="playlist-cover" />
            )}
            <div className="playlist-details">
              <h1>{playlist.name}</h1>
              <div className="playlist-meta">
                <span>{tracks.length} tracks</span>
                <a href={playlist.link} target="_blank" rel="noopener noreferrer" className="spotify-link">
                  Open in Spotify
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="track-list">
        {tracks.length === 0 ? (
          <p className="no-tracks">No tracks found in this playlist.</p>
        ) : (
          tracks.map((track, index) => (
            <div key={track.id} className="track-item">
              <div className="track-number">{index + 1}</div>
              <div className="track-info">
                <div className="track-title-artist">
                  <h3>{track.name}</h3>
                  <p>{track.artists.join(', ')}</p>
                </div>
                
                <div className="track-actions">
                  <div className="track-like">
                    {track.liked ? (
                      <button onClick={() => handleUnlike(track.id)} className="unlike-button">
                        ❤️ {track.likes || 0}
                      </button>
                    ) : (
                      <button onClick={() => handleLike(track.id)} className="like-button">
                        🤍 {track.likes || 0}
                      </button>
                    )}
                  </div>
                  
                  <div className="track-comments-count">
                    💬 {track.commentCount || 0}
                  </div>
                </div>
              </div>
              
              <div className="track-comments-section">
                {track.comments && track.comments.length > 0 && (
                  <div className="track-comments">
                    {track.comments.map((comment, i) => (
                      <div key={i} className="comment">
                        <strong>{comment.username}</strong>: {comment.content}
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="add-comment">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment(track.id)}
                  />
                  <button onClick={() => handleAddComment(track.id)}>Comment</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Playlist;