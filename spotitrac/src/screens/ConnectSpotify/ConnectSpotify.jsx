import React from "react";
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import "./ConnectSpotify.css";

const ConnectSpotify = () => {
    const handleContinueClick = async () => {
        try {
            await redirectToAuthCodeFlow();
        } catch (error) {
            console.error("Error initiating Spotify auth flow:", error);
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