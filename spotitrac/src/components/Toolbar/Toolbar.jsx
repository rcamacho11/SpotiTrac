// src/components/Toolbar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "./Toolbar.css";

const Toolbar = ({ className = "" }) => {
    const navigate = useNavigate();

    const handleHomeClick = () => {
        navigate("/home");
    };

    const handleSettingsClick = () => {
        navigate("/settings");
    };

    return (
        <div className={`toolbar-component ${className}`}>
            <div className="toolbar-container">
                <div className="toolbar-logo">MusicApp</div>
                <div className="toolbar-actions">
                    <div className="toolbar-settings" onClick={handleSettingsClick}></div>
                    <div className="toolbar-profile" onClick={handleHomeClick}></div>
                    <div className="toolbar-arrow"></div>
                </div>
            </div>
        </div>
    );
};

export default Toolbar;