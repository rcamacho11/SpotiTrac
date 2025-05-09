import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import "./HomePage.css";
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";
import TopFriends from "../../components/TopFriends/TopFriends.jsx";

const Home = () => {
    const currentUser = {
        profilePicture: "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
        name: "jas123",
        email: "rider@example.com",
        numPlaylists: "40",
        numFollowers: "36",
        numFollowing: "36",
        topPlaylist: "Spring Playlist",
        numListens: "28",
    }

    const friendsData = [
        { name: "user123", pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg", listens: "57" },
        { name: "bananaluvr", pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg", listens: "23"},
        { name: "rollingbun", pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg", listens: "15"},
        { name: "flrre01", pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg", listens: "7"},
        { name: "juwelia", pfp: "https://random.dog/851f1e84-d904-4f79-9cf6-bdf286780a05.jpg", listens: "2"},
      ];

    return (
        <div className = "home-page">
            <Toolbar/>

            <Sidebar 
                user = {currentUser}
                className="homepage-sidebar"
                style={{top: '150px', left: '20px'}}
            />

            <TopFriends
                friends = {friendsData}
                className="homepage-top-friends"
                style={{top: '-550px', left: '200px'}}
            />
            


        </div>
    );
};

export default Home;