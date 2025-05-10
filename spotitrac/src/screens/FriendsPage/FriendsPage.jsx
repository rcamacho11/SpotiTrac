import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import Toolbar from "../../components/Toolbar/Toolbar.jsx";
import "./FriendsPage.css";

const Friends = () => {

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
    }

    const friendsData = [
        { name: "user123", pfp: "https://random.dog/6d2dee92-1c09-4930-a459-e15d1ea527ad.jpg"},
        { name: "bananaluvr", pfp: "https://random.dog/e92361ac-89f1-4885-a2aa-efe7b4a6a65c.jpg"},
        { name: "rollingbun", pfp: "https://random.dog/1a0535a6-ca89-4059-9b3a-04a554c0587b.jpg"},
        { name: "flrre01", pfp: "https://random.dog/d242b545-ad14-42c9-8671-1e368a9672f0.jpg"},
        { name: "juwelia", pfp: "https://random.dog/851f1e84-d904-4f79-9cf6-bdf286780a05.jpg"},

        { name: "user6", pfp: "https://random.dog/43845f5b-607a-4774-a171-bb878bc408e3.JPG"},
        { name: "user7", pfp: "https://random.dog/43978206-a479-4753-ad33-22e16c0f7865.JPG"},
        { name: "user8", pfp: "https://random.dog/25b868be-63d4-4b59-a695-2a7719a4dcb6.jpg"},
        { name: "user9", pfp: "https://random.dog/53c82aed-03f1-4df0-bd44-f3758cd5c6d2.JPG"},
        { name: "user10", pfp: "https://random.dog/815167e9-f69a-4557-84de-e7eba5c2ba53.jpg"},

        { name: "user11", pfp: "https://random.dog/102a6197-7c40-410d-b97f-fa920aa29f28.jpg"},
        { name: "user12", pfp: "https://random.dog/2f6fc1b0-25a4-4890-a434-edbb4a23daf0.jpeg"},
        { name: "user13", pfp: "https://random.dog/6c1408d5-ec04-45a8-9556-f053ead4764e.JPG"},
        { name: "user14", pfp: "https://random.dog/9a21069b-5272-44ac-ab2b-4fcd040f8143.jpg"},
      ];

    return(
        <div className = "friends-page">
            <Toolbar />

            <Sidebar 
                user = {currentUser}
                className="playlists-page-sidebar"
                style={{ top: '150px', left: '20px' }}
            />

            <div className = "friends-container">
                <div className = "friends-header">
                    <div className = "friends-line"></div>
                    <h1 className = "friends-title">My Friends</h1>
                    <div className = "friends-line"></div>

                    <div className="friends-list">
                    {friendsData.map((friend, index) => (
                        <div key={index} className="friends-item">
                            <div 
                            className="friends-pfp" 
                            style={{ 
                                backgroundImage: `url(${friend.pfp})`,
                            }}
                            ></div>
                            <div className="friends-name">{friend.name}</div>
                        </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Friends;