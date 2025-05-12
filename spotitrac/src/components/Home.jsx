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
  const [songFeedback, setSongFeedback] = useState([]);

  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const token = await getAccessToken(code);
        localStorage.setItem("token", token);
        setAuth(true);
        window.history.replaceState({}, document.title, "/home");

        const profileData = await fetchSpotifyProfile(token);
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

  const handleEntryInputChange = (trackId, value) => {
    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        currentEntry: value
      }
    }));
  };

  const getTopSongs = () => {
    const songCounts = [];

    for (const trackId in songFeedback) {
      const entryCount = songFeedback[trackId].entries?.length || 0;
      if (entryCount > 0) {
        const song = tracks.find(t => t.id === trackId);
        if (song) {
          songCounts.push({
            trackId,
            entryCount,
            link: song.link,
            title: song.title,
            image: song.image
          });
        }
      }
    }

    return songCounts.sort((a, b) => b.entryCount - a.entryCount).slice(0, 3);
  };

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
    }
  };

  const handleSelectPlaylist = async (playlist, index) => {
    setSelectedIndex(index);
    const data = await fetchPlaylistTracks(playlist.id);
    if (data?.items) {
      const formattedTracks = data.items.map((trackItem, idx) => {
        const id = `${playlist.id}-${idx}`;
        const link = trackItem.track.external_urls?.spotify || '';
        const title = trackItem.track.name;
        const image = trackItem.track.album?.images?.[0]?.url || null;
        return { id, link, title, image };
      });
      setTracks(formattedTracks);

      const feedbackInit = {};
      formattedTracks.forEach(track => {
        feedbackInit[track.id] = {
          entries: [],
          currentEntry: ''
        };
      });
      setSongFeedback(feedbackInit);
    } else {
      setTracks([]);
    }
  };

  const handlePostEntry = (trackId) => {
    const trimmed = songFeedback[trackId].currentEntry.trim();
    if (!trimmed || !profile) return;

    const now = new Date();
    const timestamp = now.toLocaleString();
    const newEntry = {
      text: trimmed,
      timestamp,
      profileImage: profile.images?.[0]?.url || 'https://via.placeholder.com/50'
    };

    setSongFeedback(prev => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        entries: [...prev[trackId].entries, newEntry],
        currentEntry: ''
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
        )}
      </div>

      <div className="main-content">
        <>
          <div className="social-stats" style={{ marginBottom: '30px' }}>
            <div className="top-friends" style={{
              background: 'black',
              borderRadius: '15px',
              padding: '15px',
              color: 'white',
              marginBottom: '20px'
            }}>
              <h2> TOP 3 Journaled songs</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {getTopSongs().map((song, idx) => (
                  <div
                    key={idx}
                    onClick={() => window.open(song.link, '_blank')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '15px',
                      backgroundColor: '#222',
                      padding: '10px 15px',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    {song.image && (
                      <img
                        src={song.image}
                        alt={song.title}
                        style={{ width: '50px', height: '50px', borderRadius: '6px' }}
                      />
                    )}
                    <div style={{ color: 'white' }}>
                      <div style={{ fontWeight: 'bold' }}>{song.title}</div>
                      <div style={{ fontSize: '12px', color: '#1DB954' }}>{song.entryCount} entries</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {playlists.map((playlist, index) => (
            <div
              key={playlist.id}
              className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
              onClick={() => handleSelectPlaylist(playlist, index)}
              onDoubleClick={() => window.open(playlist.link, '_blank')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              {playlist.image && (
                <img
                  src={playlist.image}
                  alt="Playlist Cover"
                  style={{ width: '60px', height: '60px', borderRadius: '10px' }}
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
                    {track.link && (
                      <iframe
                        src={`https://open.spotify.com/embed/track/${track.link.split('/track/')[1]?.split('?')[0]}`}
                        width="100%"
                        height="80"
                        frameBorder="0"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        title={`Spotify player for ${track.id}`}
                        style={{ borderRadius: '12px', marginTop: '8px' }}
                      ></iframe>
                    )}

                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Add a journal entry..."
                        value={songFeedback[track.id]?.currentEntry || ''}
                        onChange={(e) => handleEntryInputChange(track.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handlePostEntry(track.id);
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
                        onClick={() => handlePostEntry(track.id)}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          borderRadius: '4px',
                          backgroundColor: '#4a90e2',
                          color: 'white',
                          cursor: 'pointer'
                        }}
                      >
                        Write
                      </button>
                    </div>

                    <ul style={{ paddingLeft: '20px' }}>
                      {songFeedback[track.id].entries.map((entry, idx) => (
                        <li key={idx} style={{ marginTop: '10px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                          <img
                            src={entry.profileImage}
                            alt="Profile"
                            style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                          />
                          <div>
                            <div style={{ fontSize: '14px' }}>{entry.text}</div>
                            <div style={{ fontSize: '11px', color: '#666' }}>{entry.timestamp}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      </div>
    </div>
  );
};

export default Home;
