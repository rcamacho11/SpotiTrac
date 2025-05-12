import React, { useEffect, useState } from 'react';
import './Home.css';
import {
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  fetchPlaylistTracks,
  redirectToAuthCodeFlow
} from '../services/spotifyAuth';
import SpotifyProfile from "./SpotifyProfile"
import TopSongs from "./TopSongs"
import PlaylistCard from "./PlaylistCard"
import TrackItem from "./TrackItem"
import Sidebar from "./Sidebar/Sidebar"
import { addJournalEntry, getJournalEntriesForTrack, getTopJournaledTracks } from '../services/journalService';


const Home = ({ setAuth }) => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [songFeedback, setSongFeedback] = useState({});
  const [allJournalEntries, setAllJournalEntries] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [topTracks, setTopTracks] = useState([]);

  const [statsData, setStatsData] = useState({
    totalPlaylists: 0,
    totalEntries: 0,
    topSong: null
  });

  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        try {
          const token = await getAccessToken(code);
          // Make sure we're storing a string token, not an object
          if (typeof token === 'string') {
            localStorage.setItem("token", token);
          } else if (token && typeof token === 'object' && token.access_token) {
            // If token is an object with access_token, store that string
            localStorage.setItem("token", token.access_token);
          } else {
            console.error("Invalid token format:", token);
            throw new Error("Failed to get a valid access token");
          }
          
          setAuth(true);
          window.history.replaceState({}, document.title, "/home");

          const profileData = await fetchSpotifyProfile(token);
          setProfile(profileData);

          setProfile(profileData); //app level

          await handleFetchSpotifyPlaylists();
          await loadTopTracks();
        } catch (err) {
          console.error("Authentication error:", err);
          setError("Authentication failed. Please try again.");
          setIsLoading(false);
        }
      } else {
        const token = localStorage.getItem("token");
        if (token) {
          setAuth(true);
          try {
            const profileData = await fetchSpotifyProfile();
            setProfile(profileData);

            setProfile(profileData); //app level

            await handleFetchSpotifyPlaylists();
            await loadTopTracks();
          } catch (err) {
            console.error("Profile fetch error:", err);
            // Token might be expired or invalid
            localStorage.removeItem("token");
            setAuth(false);
            setError("Session expired. Please log in again.");
          }
        }
      }
    }
    handleAuth();
  }, [setAuth]);

  const loadTopTracks = async () => {
    try {
      const topTracksData = await getTopJournaledTracks();
      if (topTracksData && topTracksData.length > 0) {
        setTopTracks(topTracksData.slice(0, 3).map(track => ({
          trackId: track.track_id,
          entryCount: track.entry_count,
          title: track.track_name,
          image: track.track_image,
          link: track.track_url || '#'
        })));
      }
    } catch (err) {
      console.error("Failed to load top tracks:", err);
    }
  };

  const loadEntriesForTrack = async (trackId) => {
    try {
      const entries = await getJournalEntriesForTrack(trackId);
      return entries.map(entry => ({
        text: entry.text,
        timestamp: new Date(entry.created_at).toLocaleString(),
        profileImage: profile?.images?.[0]?.url || 'https://via.placeholder.com/50'
      }));
    } catch (err) {
      console.error(`Error loading entries for track ${trackId}:`, err);
      return [];
    }
  };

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
    // If we have top tracks from the API, use those
    if (topTracks.length > 0) {
      return topTracks;
    }

    // Otherwise, calculate from local state (for the current session)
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
        setSelectedPlaylist(null);
        setTracks([]);
        // Don't reset songFeedback or allJournalEntries here to preserve entries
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
      setSelectedPlaylist(playlist);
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

        // Initialize feedback state for new tracks, preserving existing entries
        const feedbackInit = {};
        const loadEntriesPromises = [];

        formattedTracks.forEach(track => {
          // Check if we have stored entries for this track
          if (allJournalEntries[track.id]) {
            feedbackInit[track.id] = {
              entries: allJournalEntries[track.id],
              currentEntry: ''
            };
          } else {
            // Initialize with empty entries and queue up a request to load them
            feedbackInit[track.id] = {
              entries: [],
              currentEntry: ''
            };
            loadEntriesPromises.push(
              loadEntriesForTrack(track.id).then(entries => {
                if (entries.length > 0) {
                  // Store entries for this track both in feedback and allEntries
                  setSongFeedback(prev => ({
                    ...prev,
                    [track.id]: {
                      ...prev[track.id],
                      entries
                    }
                  }));
                  setAllJournalEntries(prev => ({
                    ...prev,
                    [track.id]: entries
                  }));
                }
              })
            );
          }
        });

        // Set the initial state with what we have already
        setSongFeedback(feedbackInit);
        
        // Then load any missing entries from the API
        if (loadEntriesPromises.length > 0) {
          await Promise.all(loadEntriesPromises);
        }
      } else {
        setTracks([]);
      }
    } catch (err) {
      console.error("Error fetching tracks:", err);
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
      if (!trimmed || !profile || !selectedPlaylist) return;
  
      // Save entry to backend
      const entryData = {
        text: trimmed,
        track_id: trackId,
        playlist_id: selectedPlaylist.id,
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
  
      // Update both the current feedback and the stored entries
      const updatedEntries = [
        ...(songFeedback[trackId]?.entries || []),
        newEntry
      ];
      
      setSongFeedback(prev => ({
        ...prev,
        [trackId]: {
          ...prev[trackId],
          entries: updatedEntries,
          currentEntry: ''
        }
      }));
      
      // Store entries in our persistent state
      setAllJournalEntries(prev => ({
        ...prev,
        [trackId]: updatedEntries
      }));
      
      // Refresh top tracks after adding a new entry
      setTimeout(loadTopTracks, 500);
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
          totalPlaylists={statsData.totalPlaylists}
          totalEntries={statsData.totalEntries}
          topSong={statsData.topSong}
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

          {selectedIndex !== null && tracks.length > 0 && (
            <div className="tracks-list">
              <h3>Songs in "{playlists[selectedIndex].title}"</h3>
              {isLoading ? (
                <div className="loading-indicator">Loading tracks...</div>
              ) : (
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
              )}
            </div>
          )}
        </>
      </div>
    </div>
  );
};

export default Home;