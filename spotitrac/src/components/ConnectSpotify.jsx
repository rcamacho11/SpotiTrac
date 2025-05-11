// src/components/ConnectSpotify.jsx
import React from "react";
import { redirectToAuthCodeFlow } from '../services/spotifyAuth';
import "../styles/ConnectSpotify.css";

const ConnectSpotify = () => {
    const handleContinueClick = async () => {
        try {
            console.log("Triggering Spotify auth flow...");
            await redirectToAuthCodeFlow();
        } catch (error) {
            console.error("Error initiating Spotify auth flow:", error);
            if (error.response) {
                console.error("Response details:", error.response);
            }
        }
    };
    
    return (
        <div className="connect-spotify-page">
           <div className="connect-spotify-instructions"></div>
           <div 
                className="connect-spotify-button"
                onClick={handleContinueClick} 
                style={{ cursor: "pointer" }}
           ></div>
        </div>
    );
};

export default ConnectSpotify;