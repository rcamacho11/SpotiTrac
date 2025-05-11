// src/components/TopPlaylists/TopPlaylists.jsx
import React from 'react';
import './TopPlaylists.css';

const TopPlaylists = ({ playlists = [], className = "", style }) => {
    return (
        <div className={`top-playlists-component ${className}`} style={style}>
            <div className="top-playlists-container">
                <div className="top-playlists-header">
                    <div className="top-playlists-line"></div>
                    <h1 className="top-playlists-title">Top Playlists</h1>
                    <div className="top-playlists-list">
                        {playlists.map((playlist, index) => (
                            <div key={index} className="playlist-item">
                                <div className="playlist-name">{playlist.name}</div>
                                <div className="playlist-stats">
                                    {playlist.listens} listens, {playlist.likes} likes, {playlist.comments} comments
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopPlaylists;