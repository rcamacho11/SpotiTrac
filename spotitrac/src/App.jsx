// SpotiTrac: routes, the signed-in shell (toolbar + shared Spotify/journal data) and log out.
import React, { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import AllPlaylists from './components/AllPlaylists';
import Playlist from './components/Playlist';
import Profile from './components/Profile';
import Settings from './components/Settings';
import SharePlaylist from './components/SharePlaylist';
import Toolbar from './components/Toolbar/Toolbar';
import SpotifyGate from './components/SpotifyGate';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import { hasSession } from './services/api';
import { hasSpotifySession, logout } from './services/spotifyAuth';

// Signed in means a SpotiTrac session, or a Spotify session from "Continue with Spotify".
export function isSignedIn() {
  return Boolean(hasSession() || hasSpotifySession());
}

function SignedInShell({ isAuthenticated, setAuth, onLogout }) {
  const location = useLocation();
  // Spotify sends the browser back to /home?code=…; let that through so Home can finish sign-in.
  const isSpotifyCallback = location.pathname === '/home' && new URLSearchParams(location.search).has('code');
  if (!isAuthenticated && !isSpotifyCallback) return <Navigate to="/login" replace />;

  return (
    <LibraryProvider onSpotifyConnected={() => setAuth(true)} onSessionExpired={onLogout}>
      <ShellToolbar onLogout={onLogout} />
      <Outlet />
    </LibraryProvider>
  );
}

function ShellToolbar({ onLogout }) {
  const { rider } = useLibrary();
  return <Toolbar riderName={rider.name} riderImage={rider.image} onLogout={onLogout} />;
}

function gated(element) {
  return <SpotifyGate>{element}</SpotifyGate>;
}

export function AppRoutes() {
  const [isAuthenticated, setAuth] = useState(isSignedIn);
  const navigate = useNavigate();

  const onLogout = useCallback(() => {
    logout();
    setAuth(false);
    navigate('/login', { replace: true });
  }, [navigate]);

  const guest = (element) => (isAuthenticated ? <Navigate to="/home" replace /> : element);

  return (
    <Routes>
      <Route path="/login" element={guest(<Login setAuth={setAuth} />)} />
      <Route path="/signup" element={guest(<Signup setAuth={setAuth} />)} />
      <Route element={<SignedInShell isAuthenticated={isAuthenticated} setAuth={setAuth} onLogout={onLogout} />}>
        <Route path="/home" element={gated(<Home />)} />
        <Route path="/playlists" element={gated(<AllPlaylists />)} />
        <Route path="/playlists/:playlistId" element={gated(<Playlist />)} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings onLogout={onLogout} />} />
        <Route path="/share-playlist" element={gated(<SharePlaylist />)} />
      </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? '/home' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
