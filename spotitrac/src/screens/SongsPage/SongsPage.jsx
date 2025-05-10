import React, { useState, useEffect, useRef, useContext } from "react";
import {  useLocation, useNavigate } from 'react-router-dom';
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";
import "./SongsPage.css";

const Songs = () => {

    const { state } = useLocation();
    const navigate = useNavigate();
    const currentUser = {
        profilePicture: "https://as1.ftcdn.net/v2/jpg/05/84/35/46/1000_F_584354648_ezU2cgrGVZpguEPcF87EV3Em2TJpXI2T.jpg",
        name: "jas123",
        email: "rider@example.com",
        numPlaylists: "40",
        numFollowers: "36",
        numFollowing: "36",
        topPlaylist: "Spring Playlist",
        numListens: "28",
    };

    if (!state) {
        navigate('/playlists');
        return null;
    }

    const { playlistName, songs } = state;

 return(
    <div className="songs-page">
        <Toolbar />
        <Sidebar 
            user = {currentUser}
            className="playlists-page-sidebar"
            style={{ top: '150px', left: '20px' }}
            />

        <div className="songs-container">
            <div className="songs-header">
                <div className = "songs-line"></div>
                <h1 className = "songs-title">{playlistName}</h1>
                <div className = "songs-line"></div>
                

                <div className="songs-list">
                    {songs.map((song, index) => (
                        <React.Fragment key={index}>
                            <div className="songs-item">
                                <div className="songs-number">{index + 1}</div>
                                <div className="songs-name">{song.songName}</div>
                                <div className="songs-artist">{song.songArtist}</div>
                                <div className="songs-listens">{song.songListens} Listens</div>
                                <div className="songs-likes">{song.songLikes} Likes</div>
                                <div className="songs-comments">{song.songComments} Comments</div>
                            </div>
                            <div className="songs-divider"></div>
                        </React.Fragment>
                    ))}
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className="back-button"
                >
                    ← Back to Playlists
                </button>

            </div>
        </div>
    </div>
 );  
}

export default Songs;