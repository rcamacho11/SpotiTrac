// src/components/Signup.jsx
import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import BackgroundVideo from "../import/SpotiTrac.mp4";
import { AuthContext } from '../contexts/AuthContext';
import "../styles/Login.css"; // Reuse Login.css for ticket theme

const Signup = () => {
    const [inputs, setInputs] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const videoRef = useRef(null);
    const { username, email, password } = inputs;
    const navigate = useNavigate();
    const { setAuth } = useContext(AuthContext);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.play().catch(error => {
                console.error("Video autoplay failed:", error);
            });
        }
    }, []);

    const onChange = (e) => {
        setInputs({ ...inputs, [e.target.name]: e.target.value });
    };

    const onSubmitForm = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Signup failed');
            }
            localStorage.setItem('token', data.token);
            setAuth(true);
            navigate('/home');
        } catch (err) {
            setError(err.message || 'Signup failed');
            console.error(err.message);
        }
    };

    return (
        <div className="login-page">
            <video 
                ref={videoRef} 
                autoPlay 
                loop 
                muted 
                playsInline
                className="video-background"
            >
                <source src={BackgroundVideo} type="video/mp4" />
            </video>
            
            <div className="ticket-container">
                <div className="ticket-group">
                    {error && <p className="ticket-error-message">{error}</p>}
                
                    <form onSubmit={onSubmitForm} className="ticket-form">
                        <input
                            type="text"
                            name="username"
                            placeholder="Username"
                            className="ticket-input"
                            value={username}
                            onChange={onChange}
                            autoComplete="username"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            className="ticket-input"
                            value={email}
                            onChange={onChange}
                            autoComplete="email"
                            required
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            className="ticket-input"
                            value={password}
                            onChange={onChange}
                            autoComplete="current-password"
                            required
                        />
                        <button className="login-button"></button>
                    </form>
                </div>
            </div>        
        </div>
    );
};

export default Signup;