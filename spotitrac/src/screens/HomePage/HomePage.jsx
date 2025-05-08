import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import "./HomePage.css";
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";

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

    return (
        <div className = "home-page">
            <div className = "toolbar"></div>
            <Toolbar/>

            <div className = "sidebar"></div>
            <Sidebar 
                user = {currentUser}
                className="homepage-sidebar"
                style={{top: '200px', left: '20px'}}
            />
            


        </div>
    );
};

export default Home;