import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import "./ConnectSpotify.css";

const ConnectSpotify = () => {
    
    return (
        <div className = "connect-spotify-page">
           <div className = "connect-spotify-instructions"></div>
           <div className = "connect-spotify-button"
           ></div>
        </div>
    );
};

export default ConnectSpotify;