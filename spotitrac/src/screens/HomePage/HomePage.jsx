import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import {
  redirectToAuthCodeFlow,
  getAccessToken,
  fetchSpotifyProfile,
  fetchUserPlaylists
} from '../../services/spotifyAuth';
import { AuthContext } from '../../contexts/AuthContext';
import "./HomePage.css";
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";
import TopFriends from "../../components/TopFriends/TopFriends.jsx";
import MostData from "../../components/MostData/MostData.jsx";
import TopPlaylists from "../../components/TopPlaylists/TopPlaylists.jsx";


const Home = () => {
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);

  const friendsData = [
    { name: "user123", pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg", listens: "57" },
    { name: "bananaluvr", pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg", listens: "23"},
    { name: "rollingbun", pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg", listens: "15"},
    { name: "flrre01", pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg", listens: "7"},
    { name: "juwelia", pfp: "https://random.dog/851f1e84-d904-4f79-9cf6-bdf286780a05.jpg", listens: "2"},
  ];

  const mostData = {
    mostSongLikes:{
      name: "user123",
      pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg", 
      count: "5"
    },
    mostSongComments:{
      name: "bananaluvr",
      pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg", 
      count: "2"
    },
    mostPlaylistComments:{
      name: "rollingbun",
      pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg", 
      count: "2"
    },
    mostPlaylistLikes:{
      name: "flrre01",
      pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg", 
      count: "3"
    },
  }

  const playlistsData = [
    { name: "Winter Playlist", listens: "57", likes: "3", comments: "3"},
    { name: "Spring Playlist", listens: "20", likes: "2", comments: "1"},
    { name: "Summer Playlist", listens: "12", likes: "1", comments: "0"},
    { name: "Fall Playlist", listens: "7", likes: "1", comments: "0"},
    { name: "Study Playlist",  listens: "2", likes: "1", comments: "0"},
  ];

  useEffect(() => {
    async function handleAuth() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const token = await getAccessToken(code);
        if (token) {
          localStorage.setItem("access_token", token);
          setAuth(true);
          window.history.replaceState({}, document.title, "/home");

          const profileData = await fetchSpotifyProfile();
          setProfile(profileData);
          await handleFetchSpotifyPlaylists();
        }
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
    } else {
      console.error('No playlists found or error fetching playlists.');
    }
  };

  return (
    <div className="home-page">
      <Toolbar />

      <Sidebar 
        user={profile ? {
          profilePicture: profile.images?.[0]?.url || "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
          name: profile.display_name || "jas123",
          email: profile.email || "rider@example.com",
          numPlaylists: playlists.length.toString() || "40",
          numFollowers: profile.followers?.total?.toString() || "36",
          numFollowing: "36", // Spotify API doesn't provide this directly
          topPlaylist: playlists[0]?.title || "Spring Playlist",
          numListens: "28" // Hardcoded as in original
        } : {
          profilePicture: "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
          name: "jas123",
          email: "rider@example.com",
          numPlaylists: "40",
          numFollowers: "36",
          numFollowing: "36",
          topPlaylist: "Spring Playlist",
          numListens: "28"
        }}
        className="homepage-sidebar"
        style={{ top: '150px', left: '20px' }}/>

      <div className = "content-container">
        <TopFriends
          friends={friendsData}
          className="homepage-top-friends"
          style={{ top: '0px', left: '0px' }}/>

        <MostData 
          mostSongLikes={mostData.mostSongLikes}
          mostSongComments={mostData.mostSongComments}
          mostPlaylistLikes={mostData.mostPlaylistLikes}
          mostPlaylistComments={mostData.mostPlaylistComments}
          className="homepage-most-data"
          style={{top: '0px', left: '0px'}}/>

        <TopPlaylists 
          playlists={playlistsData}
          className="homepage-top-playlists"
          style={{ top: '-0px', left: '-0px' }}/>
      </div>
      
    </div>

    

  );
};

export default Home;