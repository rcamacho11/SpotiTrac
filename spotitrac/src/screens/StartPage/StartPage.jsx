import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import BackgroundVideo from "../../import/SpotiTrac.mp4";
import "./StartPage.css";

const StartPage = () => {
  const videoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.error("Video autoplay failed:", error);
      });
    }
  }, []);

  const handleLoginClick = () =>{
    navigate("/login");
  };

  return (
    <div className="start-page">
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
         
      <div className = "card-container">
        <div className = "card-group">
          <div className="card-text-wrapper"
          onClick={handleLoginClick}
          style={{ cursor: "pointer" }}
          >
            LOGIN</div>
        </div>        
      </div>
    </div>
  );
};

export default StartPage;