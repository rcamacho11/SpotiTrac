import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCog, FaUser, FaArrowRight } from 'react-icons/fa';
import  ToolbarLogo  from '../import/ToolbarLogo.svg'
import './Toolbar.css';

const Toolbar = ({ isAuthPage, isAuthenticated }) => {
  const navigate = useNavigate();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);

  const [stats, setStats] = useState({
    totalEntries: 0,
    mostPopularSong: '',
    totalPlaylists: 0
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserStats();
    }
  }, [isAuthenticated]);

  const fetchUserStats = async () => {
    try {
      // Replace with your actual API endpoints
      const responses = await Promise.all([
        fetch('/api/journal/entries/count'),
        fetch('/api/playlists/most-popular'),
        fetch('/api/playlists/count')
      ]);
      
      const [entriesCount, popularSong, playlistsCount] = await Promise.all(
        responses.map(res => res.json())
      );

      setStats({
        totalEntries: entriesCount.total || 0,
        mostPopularSong: popularSong.name  || 0,
        totalPlaylists: playlistsCount.total || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const toggleDropdown = (dropdownName) => {
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setActiveDropdown(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login'; // Full redirect to clear state
  };

  // Close dropdown when clicking outside
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setActiveDropdown(null);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <>
      <div className="top-stripe"></div>
      <nav className="navbar" ref={dropdownRef}>
        <div
          className="navbar-left"
          style={{ cursor: 'pointer' }}
          onClick={() => handleNavigation('/home')}
        >
            <img src ={ToolbarLogo} style={{ width: '400px', height: 'auto' }}/>
        </div>

        {!isAuthPage && (
          <div className="navbar-right">

        {/* Stats Display - Add this section */}
          <div className="stats-container">
            <div className="stat-item">
              <span className="stat-number">{stats.totalEntries}</span>
              <span className="stat-label">Entries</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.totalPlaylists}</span>
              <span className="stat-label">Playlists</span>
            </div>
            {stats.mostPopularSong && (
              <div className="stat-item">
                <span className="stat-label">Top:</span>
                <span className="stat-playlist">{stats.mostPopularSong}</span>
              </div>
            )}
          </div>

            {/* Settings Dropdown */}
            <div className="dropdown">
              <div 
                className="icon-circle"
                onClick={() => toggleDropdown('settings')}
              >
                <FaCog className="icon" />
              </div>
              {activeDropdown === 'settings' && (
                <div className="dropdown-content">
                  <div
                    className="dropdown-item"
                    onClick={() => handleNavigation('/settings')}
                  >
                    Settings
                  </div>
                  <div className="dropdown-item">Preferences</div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="dropdown">
              <div 
                className="icon-circle"
                onClick={() => toggleDropdown('profile')}
              >
                <FaUser className="icon" />
              </div>
              {activeDropdown === 'profile' && (
                <div className="dropdown-content">
                  <div
                    className="dropdown-item"
                    onClick={() => handleNavigation('/profile')}
                  >
                    Profile
                  </div>
                  <div className="dropdown-item" onClick={handleLogout}>
                    Logout
                  </div>
                </div>
              )}
            </div>

            {/* Share Playlist Dropdown */}
            <div className="dropdown">
              <div onClick={() => toggleDropdown('share')}>
                <FaArrowRight className="icon arrow-white" />
              </div>
              {activeDropdown === 'share' && (
                <div className="dropdown-content">
                  <div
                    className="dropdown-item"
                    onClick={() => handleNavigation('/share-playlist')}
                  >
                    Share Playlist
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Toolbar;