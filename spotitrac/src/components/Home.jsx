import React, { useEffect, useState } from 'react';
import './Home.css';
import {
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchPlaylistTracks,
  redirectToAuthCodeFlow
} from '../services/spotifyAuth';
import { addJournalEntry, getJournalEntriesForTrack } from '../services/journalService';
import SpotifyProfile from "./SpotifyProfile"
import TopSongs from "./TopSongs"
import PlaylistCard from "./PlaylistCard"
import TrackItem from "./TrackItem"
import Sidebar from "./Sidebar/Sidebar"

const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [statsData, setStatsData] = useState({
    totalPlaylists: 0,
    totalEntries: 0,
    topSong: null
  });

  useEffect(() => {
    async function handleAuth() {
      try {
        setLoading(true);
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");

        if (code) {
          const token = await getAccessToken(code);
          localStorage.setItem("token", token);
          setAuth(true);
          window.history.replaceState({}, document.title, "/home");

          const profileData = await fetchSpotifyProfile(token);
          setProfile(profileData);

          setProfile(profileData); //app level

          await handleFetchSpotifyPlaylists();
        } else {
          const token = localStorage.getItem("access_token");
          if (token) {
            setAuth(true);
            const profileData = await fetchSpotifyProfile();
            setProfile(profileData);

            setProfile(profileData); //app level

            await handleFetchSpotifyPlaylists();
          }
        }
      } catch (err) {
        console.error("Auth error:", err);
        setError("Failed to authenticate with Spotify. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    handleAuth();
  }, [setAuth]);

  useEffect(() => {
    // Calculate total entries and find top song
    let totalEntries = 0;
    let maxEntries = 0;
    let topSong = null;

    Object.keys(songFeedback).forEach(trackId => {
      const entriesCount = songFeedback[trackId]?.entries?.length || 0;
      totalEntries += entriesCount;
      
      if (entriesCount > maxEntries) {
        maxEntries = entriesCount;
        const track = tracks.find(t => t.id === trackId);
        if (track) {
          topSong = {
            ...track,
            entryCount: entriesCount
          };
        }
      }
    });

    setStatsData({
      totalPlaylists: playlists.length,
      totalEntries,
      topSong
    });
  }, [playlists, songFeedback, tracks]);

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
      setLoading(true);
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
      setLoading(false);
    }
  };

  const handleSelectPlaylist = async (playlist, index) => {
    try {
      setLoading(true);
      setSelectedIndex(index);
      
      const data = await fetchPlaylistTracks(playlist.id);
      if (data?.items) {
        const formattedTracks = data.items.map((trackItem) => {
          const track = trackItem.track;
          // Use the actual Spotify track ID, not a composite ID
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
            // Attempt to load entries from backend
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
            // If there's an error, initialize with empty entries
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
      setLoading(false);
    }
  };

  const handlePostEntry = async (trackId) => {
    try {
      const track = tracks.find(t => t.id === trackId);
      if (!track) return;
      
      const trimmed = songFeedback[trackId]?.currentEntry?.trim();
      if (!trimmed || !profile) return;
  
      // Create entry data for backend
      const entryData = {
        text: trimmed,
        track_id: trackId,
        playlist_id: playlists[selectedIndex].id,
        track_name: track.title,
        track_image: track.image
      };
      
      // Save to backend
      await addJournalEntry(entryData);
  
      // Update local state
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

  return (
    <div className="home-wrapper">
      <div className="spotify-profile">
        <Sidebar 
          profile={profile} 
          totalPlaylists={statsData.totalPlaylists}
          totalEntries={statsData.totalEntries}
          topSong={statsData.topSong}
          onLogin={redirectToAuthCodeFlow} 
        />
      </div>

      <div className="main-content">
        <>
          {loading && !profile ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading...</p>
            </div>
          ) : error ? (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>Retry</button>
            </div>
          ) : (
            <>
              <div className="social-stats" style={{ marginBottom: '30px' }}>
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

              {loading && selectedIndex !== null ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading tracks...</p>
                </div>
              ) : selectedIndex !== null && tracks.length > 0 && (
                <div className="tracks-list">
                  <h3>Songs in "{playlists[selectedIndex].title}"</h3>
                  <ul>
                    {tracks.map((track) => (
                      <TrackItem
                        key={track.id}
                        track={track}
                        entry={songFeedback[track.id]}
                        onEntryChange={handleEntryInputChange}
                        onPostEntry={handlePostEntry}
                      />
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </>
      </div>
    </div>
  );
};

export default Home;