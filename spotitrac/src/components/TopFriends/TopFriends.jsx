// src/components/TopFriends.jsx
import React from "react";
import { useNavigate } from 'react-router-dom';
import "./TopFriends.css";

const TopFriends = ({ friends = [], style, className = "" }) => {
    const navigate = useNavigate();

    const handlePlaylistsClick = () => {
        navigate("/friends");
    };

    return (
        <div className={`top-friends-component ${className}`} style={style}>
            <div className="top-friends-container">
                <div className="top-friends-header">
                    <div className="top-friends-line"></div>
                    <h1 className="top-friends-title">Top Friends</h1>
                    <div className="top-friends-list">
                        {friends.map((friend, index) => (
                            <div key={index} className="friend-item">
                                <div
                                    className="friend-pfp"
                                    style={{
                                        backgroundImage: `url(${friend.pfp})`,
                                    }}
                                ></div>
                                <div className="friend-name">{friend.name}</div>
                                <div className="friend-listens">{friend.listens} listens</div>
                            </div>
                        ))}
                    </div>
                    <div
                        className="top-friends-arrow"
                        onClick={handlePlaylistsClick}
                        style={{ cursor: "pointer" }}
                    ></div>
                </div>
            </div>
        </div>
    );
};

export default TopFriends;