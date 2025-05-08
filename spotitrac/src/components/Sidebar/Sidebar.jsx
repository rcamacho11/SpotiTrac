import React, { useState, useEffect, useRef } from "react";

import "./Sidebar.css";

const Sidebar = ({user, style, className = ""}) => {

    return (
        <div className = {`sidebar-component ${className}`} style={style}>
            <div className = "sidebar-container">
                <div className = "sidebar-img">
                    <img className = "profile-picture" src={user.profilePicture}/>
                    <h1 className = "username">{`${user.name}`}</h1>

                    <h2 className = "num-playlists">{`${user.numPlaylists}`}</h2>
                    <h2 className = "num-followers">{`${user.numFollowers}`}</h2>
                    <h2 className = "num-following">{`${user.numFollowing}`}</h2>

                    <h3 className = "top-playlist">{`${user.topPlaylist}`}</h3>
                    <h3 className = "num-listens">{`${user.numListens}`}</h3>
                    
                </div>
            </div>
        </div>
    );
};

export default Sidebar;