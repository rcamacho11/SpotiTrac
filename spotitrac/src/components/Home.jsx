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
      </div>
    </div>
  );
};

export default Home;
