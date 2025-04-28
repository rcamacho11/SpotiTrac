import React, { useState } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';

function App() {
  const [showSignup, setShowSignup] = useState(false);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      {showSignup ? (
        <Signup switchToLogin={() => setShowSignup(false)} />
      ) : (
        <Login switchToSignup={() => setShowSignup(true)} />
      )}
    </div>
  );
}

export default App;
