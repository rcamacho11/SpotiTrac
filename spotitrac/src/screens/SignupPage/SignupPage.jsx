import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import BackgroundVideo from "../../import/SpotiTrac.mp4";
import "./SignupPage.css";

const Signup = ({ setAuth }) => {
    const [inputs, setInputs] = useState({
        username:'',
        email: '',
        password: '',
        confirmPassword:'',
    });
    const [error, setError] = useState('');
    const videoRef = useRef(null);
    const { username, email, password, confirmPassword} = inputs;
    const navigate = useNavigate();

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
    
    if (password !== confirmPassword){
        setError('Passwords do not match');
        return;
    }

    try {
      // When your backend is ready, uncomment this code
            /*
            const response = await fetch('http://localhost:5000/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const parseRes = await response.json();
            if (parseRes.token) {
                localStorage.setItem('token', parseRes.token);
                setAuth(true);
            } else {
                setError(parseRes.message || 'Registration failed');
                return;
            }
            */
      
      // DEMO MODE: Always succeed in demo mode
      console.log('Demo login successful:', { email, password });
      localStorage.setItem('token', 'fake-jwt-token');
      setAuth(true);
      
    } catch (err) {
      setError('Invalid credentials');
      console.error(err.message);
    }
  };

  const handleLoginClick = () =>{
    navigate("/login");
  };

  return (
    <div className="signup-page">
      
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
         
        <div className = "ticket-container">
            <div className = "ticket-group">
                {error && <p className="ticket-error-message">{error}</p>}

              <form onSubmit={onSubmitForm} className="ticket-form">
                  <input
                      type="username"
                      name="username"
                      placeholder="Username"
                      className="ticket-input"
                      value={username}
                      onChange={onChange}
                      required
                  />
                  
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        className="ticket-input"
                        value={email}
                        onChange={onChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        className="ticket-input"
                        value={password}
                        onChange={onChange}
                        required
                    />

                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        className="ticket-input"
                        value={confirmPassword}
                        onChange={onChange}
                        required
                    />

                    {/* Fixed the button */}
                    <button type="submit" className="singUp-button">
                    </button>
                </form>
                    <div className="ticket-text-wrapper"
                    onClick={handleLoginClick}
                    style={{ cursor: "pointer" }}
                    >
                        signUP
                    </div>
                </div>
            </div>        
        </div>  
    
  );
};

export default Signup;