import React, { useEffect, useState } from 'react';
import './Home.css';
import {
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchPlaylistTracks,
  redirectToAuthCodeFlow
} from '../services/spotifyAuth';
<<<<<<< HEAD
import SpotifyProfile from "./SpotifyProfile"
import TopSongs from "./TopSongs"
import PlaylistCard from "./PlaylistCard"
import TrackItem from "./TrackItem"
import Sidebar from "./Sidebar/Sidebar"

=======
import { addJournalEntry, getJournalEntriesForTrack } from '../services/journalService';
>>>>>>> 0a80a9d9adf9dde55260a68c9f1174553c83b78c

const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function handleAuth() {
      try {
        setIsLoading(true);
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
      } catch (err) {
        console.error("Auth error:", err);
        setError("Failed to authenticate with Spotify. Please try again.");
      } finally {
        setIsLoading(false);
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
      const entryCount = songFeedback[trackId]?.entries?.length || 0;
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
    try {
      setIsLoading(true);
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
    } catch (err) {
      console.error("Error fetching playlists:", err);
      setError("Failed to load playlists. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPlaylist = async (playlist, index) => {
    try {
      setIsLoading(true);
      setSelectedIndex(index);
      
      const data = await fetchPlaylistTracks(playlist.id);
      if (data?.items) {
        const formattedTracks = data.items.map((trackItem) => {
          const track = trackItem.track;
          return {
            id: track.id,
            link: track.external_urls?.spotify || '',
            title: track.name,
            artist: track.artists.map(a => a.name).join(', '),
            album: track.album?.name,
            image: track.album?.images?.[0]?.url || null
          };
        });
        setTracks(formattedTracks);

        // Initialize feedback state for each track
        const feedbackInit = {};
        
        // Load existing journal entries for each track
        for (const track of formattedTracks) {
          try {
            const entries = await getJournalEntriesForTrack(track.id);
            
            feedbackInit[track.id] = {
              entries: entries.map(entry => ({
                text: entry.text,
                timestamp: new Date(entry.timestamp).toLocaleString(),
                profileImage: profile.images?.[0]?.url || 'https://via.placeholder.com/50'
              })),
              currentEntry: ''
            };
          } catch (err) {
            console.error(`Error loading journal entries for track ${track.id}:`, err);
            feedbackInit[track.id] = {
              entries: [],
              currentEntry: ''
            };
          }
        }
        
        setSongFeedback(feedbackInit);
      } else {
        setTracks([]);
        setSongFeedback({});
      }
    } catch (err) {
      console.error("Error selecting playlist:", err);
      setError("Failed to load tracks. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostEntry = async (trackId) => {
    try {
      const track = tracks.find(t => t.id === trackId);
      if (!track) return;
      
      const trimmed = songFeedback[trackId]?.currentEntry?.trim();
      if (!trimmed || !profile) return;
  
      // Save entry to backend
      const entryData = {
        text: trimmed,
        track_id: trackId,
        playlist_id: playlists[selectedIndex].id,
        track_name: track.title,
        track_image: track.image
      };
      
      await addJournalEntry(entryData);
  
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
          entries: [...(prev[trackId]?.entries || []), newEntry],
          currentEntry: ''
        }
      }));
    } catch (err) {
      console.error("Error posting journal entry:", err);
      alert("Failed to save journal entry. Please try again.");
    }
  };

  if (isLoading && !profile) {
    return (
      <div className="home-wrapper loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-wrapper error">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-wrapper">
      <div className="spotify-profile">

        <Sidebar 
          profile={profile} 
          onLogin={redirectToAuthCodeFlow} 
        />
{/* 
        <SpotifyProfile 
          profile={profile} 
          onLogin={redirectToAuthCodeFlow} 
        /> */}
        
      </div>

      <div className="main-content">
        <>
          <div className="social-stats" style={{ marginBottom: '30px' }}>
<<<<<<< HEAD
            
          <TopSongs className="top-song" songs={getTopSongs()} />

          </div>

          {playlists.map((playlist, index) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              isSelected={selectedIndex === index}
              onSelect={() => handleSelectPlaylist(playlist, index)}
              onDoubleClick={() => window.open(playlist.link, '_blank')}
            />
          ))}
=======
            <div className="top-friends" style={{
              background: 'black',
              borderRadius: '15px',
              padding: '15px',
              color: 'white',
              marginBottom: '20px'
            }}>
              <h2>TOP 3 Journaled songs</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {getTopSongs().length > 0 ? (
                  getTopSongs().map((song, idx) => (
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
                  ))
                ) : (
                  <p style={{ color: '#aaa', textAlign: 'center', padding: '10px' }}>
                    No journal entries yet. Start adding entries to tracks!
                  </p>
                )}
              </div>
            </div>
          </div>

          <h3>Your Playlists</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
            {playlists.map((playlist, index) => (
              <div
                key={playlist.id}
                className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
                onClick={() => handleSelectPlaylist(playlist, index)}
                onDoubleClick={() => window.open(playlist.link, '_blank')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: selectedIndex === index ? '#282828' : '#181818',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  minWidth: '200px',
                  maxWidth: '300px'
                }}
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
          </div>
>>>>>>> 0a80a9d9adf9dde55260a68c9f1174553c83b78c

          {isLoading && selectedIndex !== null && (
            <div className="loading-tracks">
              <div className="loading-spinner" style={{ width: '30px', height: '30px', margin: '20px auto' }}></div>
              <p>Loading tracks...</p>
            </div>
          )}

          {selectedIndex !== null && tracks.length > 0 && !isLoading && (
            <div className="tracks-list">
              <h3>Songs in "{playlists[selectedIndex].title}"</h3>
              <ul>
                {tracks.map((track) => (
<<<<<<< HEAD
                  <TrackItem
                    key={track.id}
                    track={track}
                    entry={songFeedback[track.id]}
                    onEntryChange={handleEntryInputChange}
                    onPostEntry={handlePostEntry}
                  />
=======
                  <li key={track.id} style={{ marginBottom: '25px' }}>
                    {track.link && (
                      <iframe
                        src={`https://open.spotify.com/embed/track/${track.link.split('/track/')[1]?.split('?')[0] || track.id}`}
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
                      {songFeedback[track.id]?.entries?.length > 0 ? (
                        songFeedback[track.id].entries.map((entry, idx) => (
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
                        ))
                      ) : (
                        <li style={{ marginTop: '10px', color: '#888', fontStyle: 'italic' }}>
                          No journal entries for this track yet.
                        </li>
                      )}
                    </ul>
                  </li>
>>>>>>> 0a80a9d9adf9dde55260a68c9f1174553c83b78c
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