import React, { useContext } from "react";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";
import StartPage from "./screens/StartPage/StartPage";
import Login from "./screens/LoginPage/Login";
import Signup from "./screens/SignupPage/SignupPage";
import ConnectSpotify from "./screens/ConnectSpotify/ConnectSpotify";
import Home from "./screens/HomePage/HomePage";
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
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;