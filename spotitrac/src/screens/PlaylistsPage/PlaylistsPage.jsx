import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";
import "./PlaylistsPage.css";

const Playlists = () => {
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

    const allPlaylists = [
        { name: "Winter Playlist", listens: "57", likes: "3", comments: "3", 
            songs: [
                {songName: "Song1", songArtist: "ArtistA", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song2", songArtist: "ArtistB", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        },
        { name: "Spring Playlist", listens: "20", likes: "2", comments: "1", 
            songs: [
                {songName: "Song3", songArtist: "ArtistC", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song4", songArtist: "ArtistD", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        },
        { name: "Summer Playlist", listens: "12", likes: "1", comments: "0", 
            songs: [
                {songName: "Song5", songArtist: "ArtistE", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song6", songArtist: "ArtistF", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        },
        { name: "Fall Playlist", listens: "7", likes: "1", comments: "0", 
            songs: [
                {songName: "Song7", songArtist: "ArtistG", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song8", songArtist: "ArtistH", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        },
        { name: "Study Playlist",  listens: "2", likes: "1", comments: "0", 
            songs: [
                {songName: "Song9", songArtist: "ArtistI", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song10", songArtist: "ArtistJ", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        },
        { name: "My Playlist #6",  listens: "1", likes: "0", comments: "0", 
            songs: [
                {songName: "Song11", songArtist: "ArtistK", songListens: "0", songLikes: "0", songComments: "0"},
                {songName: "Song12", songArtist: "ArtistL", songListens: "0", songLikes: "0", songComments: "0"},
            ]
        }
    ]

    const navigate = useNavigate();

    const handlePlaylistsClick = (playlist) => {
        navigate('/playlists-songs', { 
            state: { 
                playlistName: playlist.name,
                songs: playlist.songs,
                playlistData: playlist 
            }
        });
    };

    return(
        <div className = "playlists-page">
            <Toolbar />

            <Sidebar 
            user = {currentUser}
            className="playlists-page-sidebar"
            style={{ top: '150px', left: '20px' }}
            />

            <div className = "playlists-container">
                <div className = "playlists-header">
                    <div className = "playlists-line"></div>
                    <h1 className = "playlists-title">My Playlists</h1>
                    <div className = "circle-side"
                        style={{ 
                        backgroundColor: "#C132AE" 
                        }}>{'>'}</div>
                    <div className = "circle-side"
                        style={{ 
                        backgroundColor: "#073686"
                        }}>{'>'}</div>
                <div className = "playlists-line"></div>

                <div className="playlists-list">
                    {allPlaylists.map((playlist, index) => (
                    <React.Fragment key={index}>
                    <div key={index} className="playlists-item">
                        <div className="playlists-name"
                            onClick={() => handlePlaylistsClick(playlist)}>
                            {playlist.name}
                        </div>
                        <div className="playlists-listens">{playlist.listens} Listens</div>
                        <div className="playlists-likes">{playlist.likes} Likes</div>
                        <div className="playlists-comments">{playlist.comments} Comments</div>
                        
                    </div>
                    <div className = "playlists-divider"></div>
                    </React.Fragment>
                    ))}
                </div>
                    
                    
                </div>
            </div>
        </div>
    );
};

export default Playlists;