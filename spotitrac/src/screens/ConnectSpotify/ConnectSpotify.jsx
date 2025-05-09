import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import "./ConnectSpotify.css";

const ConnectSpotify = () => {
    const navigate = useNavigate();

    const handleHomeClick = () =>{
        navigate("/home");
    };
    
    
    return (
        <div className = "connect-spotify-page">
           <div className = "connect-spotify-instructions"></div>
           <div className = "connect-spotify-button"
                onClick={handleHomeClick} 
                style={{ cursor: "pointer" }}></div>
        </div>
    );
};

export default ConnectSpotify;