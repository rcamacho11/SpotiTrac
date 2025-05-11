// src/components/Toolbar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "./Toolbar.css";

const Toolbar = ({ style, className = "" }) => {
    const navigate = useNavigate();

    const handleHomeClick = () => {
        navigate("/home");
    };

    const handleSettingsClick = () => {
        navigate("/settings");
    };

    return (
        <div className={`toolbar-component ${className}`} style={style}>
            <div className="toolbar-container">
                <div className="toolbar-header">
                    <div className="toolbar-line"></div>
                    <div className="toolbar-logo"></div>
                    <div
                        className="toolbar-settings"
                        onClick={handleSettingsClick}
                        style={{ cursor: "pointer" }}
                    ></div>
                    <div
                        className="toolbar-profile"
                        onClick={handleHomeClick}
                        style={{ cursor: "pointer" }}
                    ></div>
                    <div className="toolbar-arrow"></div>
                </div>
            </div>
        </div>
    );
};

export default Toolbar;