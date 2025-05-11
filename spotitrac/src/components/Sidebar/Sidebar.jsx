// src/components/Sidebar.jsx
import React from "react";
import "./Sidebar.css";

const Sidebar = ({ user, className = "" }) => {
  return (
    <div className={`sidebar-component ${className}`}>
      <div className="sidebar-container">
        <img className="profile-image" src={user.profilePicture} alt="Profile" />
        <h1 className="username">{user.name}</h1>
        <p className="num-playlists">{user.numPlaylists} Playlists</p>
      </div>
    </div>
  );
};

export default Sidebar;