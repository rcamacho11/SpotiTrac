// src/components/MostData.jsx
import React from "react";
import "./MostData.css";

const MostData = ({ mostSongLikes, mostSongComments, mostPlaylistLikes, mostPlaylistComments, className = "" }) => {
    return (
        <div className={`most-data-component ${className}`}>
            <div className="most-data-container">
                <div className="most-data-grid">
                    <div className="most-data-likes">
                        <div className="most-data-line"></div>
                        <h1 className="most-data-title">Most Song Likes</h1>
                        <div className="user-info">
                            <div
                                className="most-data-user"
                                style={{ backgroundImage: `url(${mostSongLikes.pfp})` }}
                            ></div>
                            <h2 className="username">{mostSongLikes.name}</h2>
                            <h2 className="like-data">{mostSongLikes.count}</h2>
                            <h2 className="like-description">Songs Liked</h2>
                        </div>
                    </div>
                    <div className="most-data-comments">
                        <div className="most-data-line"></div>
                        <h1 className="most-data-title">Most Song Comments</h1>
                        <div className="user-info">
                            <div
                                className="most-data-user"
                                style={{ backgroundImage: `url(${mostSongComments.pfp})` }}
                            ></div>
                            <h2 className="username">{mostSongComments.name}</h2>
                            <div className="circle-most-data" style={{ backgroundColor: "#073686" }}></div>
                            <h2 className="comment-data">{mostSongComments.count}</h2>
                            <h2 className="comment-description">Songs Commented On</h2>
                        </div>
                    </div>
                    <div className="most-data-comments">
                        <div className="most-data-line"></div>
                        <h1 className="most-data-title">Most Playlist Comments</h1>
                        <div className="user-info">
                            <div
                                className="most-data-user"
                                style={{ backgroundImage: `url(${mostPlaylistComments.pfp})` }}
                            ></div>
                            <h2 className="username">{mostPlaylistComments.name}</h2>
                            <div className="circle-most-data" style={{ backgroundColor: "#FB6119" }}></div>
                            <h2 className="comment-data">{mostPlaylistComments.count}</h2>
                            <h2 className="comment-description">Playlists Commented On</h2>
                        </div>
                    </div>
                    <div className="most-data-likes">
                        <div className="most-data-line"></div>
                        <h1 className="most-data-title">Most Playlist Likes</h1>
                        <div className="user-info">
                            <div
                                className="most-data-user"
                                style={{ backgroundImage: `url(${mostPlaylistLikes.pfp})` }}
                            ></div>
                            <h2 className="username">{mostPlaylistLikes.name}</h2>
                            <h2 className="like-data">{mostPlaylistLikes.count}</h2>
                            <h2 className="like-description">Playlists Liked</h2>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MostData;