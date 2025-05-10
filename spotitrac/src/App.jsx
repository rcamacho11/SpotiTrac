import React, { useContext } from "react";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";
import StartPage from "./screens/StartPage/StartPage";
import Login from "./screens/LoginPage/Login";
import Signup from "./screens/SignupPage/SignupPage";
import ConnectSpotify from "./screens/ConnectSpotify/ConnectSpotify";
import Home from "./screens/HomePage/HomePage";
import Playlists from "./screens/PlaylistsPage/PlaylistsPage";
import Songs from "./screens/SongsPage/SongsPage";
import Friends from "./screens/FriendsPage/FriendsPage";
import { AuthContext } from './contexts/AuthContext';

const ProtectedRoute = () => {
  const { isAuthenticated } = useContext(AuthContext);
  return isAuthenticated ? <Home /> : <Navigate to="/login" />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <StartPage />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/connect-spotify",
    element: <ConnectSpotify />,
  },
  {
    path: "/home",
    element: <ProtectedRoute />,
  },
  {
    path: "/playlists",
    element: <Playlists />,
  },
  {
    path: "/playlists-songs",
    element: <Songs />,
  },
  {
    path: "/friends",
    element: <Friends />,
  },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;