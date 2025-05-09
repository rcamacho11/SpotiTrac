import React from "react";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
// import { LinkSpotify } from "./screens/LinkSpotify";
// import { LogInPage } from "./screens/LogInPage";
// import { SignUpPage } from "./screens/SignUpPage";
import StartPage from "./screens/StartPage/StartPage";
import Login from "./screens/LoginPage/Login";
import Signup from "./screens/SignupPage/SignupPage";
import ConnectSpotify from "./screens/ConnectSpotify/ConnectSpotify";
import Home from "./screens/HomePage/HomePage";
import Settings from "./screens/SettingsPage/SettingsPage";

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
    path: "/signup",
    element: <Signup />,
    
  },
  {
    path: "/home",
    element: <Home />,
    
  },
  {
    path: "/settings",
    element: <Settings />,
    
  },
  {
    path: "/connect-spotify",
    element: <ConnectSpotify />,
    
  },
//   {
//     path: "/log-in-page",
//     element: <LogInPage />,
//   },
//   {
//     path: "/sign-up-page",
//     element: <SignUpPage />,
//   },
//   {
//     path: "/link-spotify",
//     element: <LinkSpotify />,
//   },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;