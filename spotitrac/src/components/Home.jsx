// components/Home.jsx
import React from 'react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-wrapper">
      {/* Left Sidebar */}
      <div className="sidebar">
        <div className="circle-button yellow">button</div>
        <div className="circle-button blue"></div>
        <div className="circle-button purple"></div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="playlist-card">
          <p>
            Playlist with amount of likes/dislikes and amount of comments<br />
            can click for more information
          </p>
        </div>
        <div className="playlist-card bottom-card">
          {/* Optional: Add icon or actions here */}
        </div>
      </div>
    </div>
  );
};

export default Home;
