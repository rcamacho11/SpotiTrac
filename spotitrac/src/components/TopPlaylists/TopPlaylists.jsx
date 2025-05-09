import React, { useState, useEffect, useRef } from "react";

import "./TopPlaylists.css";

const TopPlaylists = ({ playlists = [], style, className = ""}) => {

    return (
        <div className = {`top-playlists-component ${className}`} style={style}>
            <div className = "top-playlists-container">
                <div className = "top-playlists-header">
                    <div className = "top-playlists-line"></div>
                    <h1 className = "top-playlists-title">Top Playlists</h1>
                    <div className = "circle-side"
                        style={{ 
                        backgroundColor: "#C132AE" 
                        }}>{'>'}</div>
                    <div className = "circle-side"
                        style={{ 
                        backgroundColor: "#073686"
                        }}>{'>'}</div>
                <div className = "top-playlists-line"></div>

                <div className="top-playlists-list">
                    {playlists.map((playlists, index) => (
                    <>
                    <div key={index} className="playlists-item">
                        <div className="playlists-name">{playlists.name}</div>
                        <div className="playlists-listens">{playlists.listens} Listens</div>
                        <div className="playlists-likes">{playlists.likes} Likes</div>
                        <div className="playlists-comments">{playlists.comments} Comments</div>
                        
                    </div>
                    <div className = "top-playlists-divider"></div>
                    </>
                    ))}
                </div>
                    
                    <div className = "top-playlists-arrow"></div>
                </div>
            </div>
        </div>
    );
};

export default TopPlaylists;