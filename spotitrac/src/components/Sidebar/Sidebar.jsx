import React from 'react';
import "./Sidebar.css";

const SpotifySidebar = ({ profile, totalPlaylists, totalEntries, topSong , onLogin, style, className = "" }) => {
  // Default values for user props
//   const {
//     profilePicture = profile?.images?.[0]?.url || 'https://random.dog/3a085a78-900e-4206-a864-74c31d4d696b.jpg',
//     name = profile?.display_name || "Spotify User",
//     numPlaylists = 0,
//     numFollowers = 0,
//     numFollowing = 0,
//     topPlaylist = "Not available",
//     numListens = 0
//   } = user || {};

  if (!profile) {
    return (
            <div className = "not-logged">
                <p >You are not logged in with Spotify.</p>

                <button
                onClick={onLogin}
                className="spotify-login-button"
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
    );
  }

  return (
    <div className={`sidebar-component ${className}`} style={style}>
      <div className="sidebar-container">
        <div className="sidebar-img">
            <a href={profile.external_urls?.spotify} target="_blank" rel="noreferrer">
            <img
              src={profile.images?.[0]?.url || 'https://via.placeholder.com/150?text=Profile'}
              alt="Spotify Profile"
              width="150"
              height="150"
              style={{ borderRadius: '50%', objectFit: 'cover' }}
              className = "profile-picture"
            />  
          </a>
        </div>

        <div className="username">
          <h3>{profile.display_name}</h3>
        </div>

        <div className = "num-playlists">{totalPlaylists || 0}</div>

        <div className = "num-entries">{totalEntries || 0}</div>

        <div className = "top-song">{topSong || 0}</div>

      </div>
    </div>
  );
};

export default SpotifySidebar;