import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import { redirectToAuthCodeFlow } from '../../services/spotifyAuth';
import BackgroundVideo from "../../import/SpotiTrac.mp4";
import { AuthContext } from '../../contexts/AuthContext';
import "./Login.css";

const Login = () => {
    const [inputs, setInputs] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const videoRef = useRef(null);
    const { email, password } = inputs;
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
            const response = await fetch('http://localhost:5000/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            localStorage.setItem('token', data.token);
            setAuth(true);
            navigate('/home');
        } catch (err) {
            setError(err.message || 'Invalid credentials');
            console.error(err.message);
        }
    };

    const handleSignupClick = () => {
        navigate("/signup");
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
                        <button className="login-button">Login</button>
                    </form>
                    <div className="ticket-text-wrapper"
                        onClick={handleSignupClick}
                        style={{ cursor: "pointer" }}
                    >
                        SIGN UP
                    </div>
                </div>
            </div>        
        </div>  
    );
};

export default Login;