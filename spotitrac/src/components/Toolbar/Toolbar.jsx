import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCog, FaUser, FaArrowRight } from 'react-icons/fa';
import  ToolbarLogo  from '../import/ToolbarLogo.svg'
import './Toolbar.css';

const Toolbar = ({ isAuthPage, isAuthenticated, profile}) => {
  const navigate = useNavigate();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);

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
                    <a href={profile.external_urls?.spotify} target="_blank" rel="noreferrer"></a>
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