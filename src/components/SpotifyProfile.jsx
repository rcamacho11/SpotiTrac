const SpotifyProfile = ({ profile, onLogin }) => {
  
    if (!profile) {

    return (
      <div className>
        <p>You are not logged in with Spotify.</p>
        <button
          onClick={onLogin}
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
    <div>
      <h2>Welcome, {profile.display_name}!</h2>
      <div style={{ marginTop: '15px' }}>
        <a href={profile.external_urls?.spotify} target="_blank" rel="noreferrer">
          <img
            src={profile.images?.[0]?.url || 'https://via.placeholder.com/150?text=Profile'}
            alt="Spotify Profile"
            width="150"
            height="150"
            style={{ borderRadius: '50%', objectFit: 'cover' }}
          />
        </a>
      </div>
    </div>
  );
};

export default SpotifyProfile;