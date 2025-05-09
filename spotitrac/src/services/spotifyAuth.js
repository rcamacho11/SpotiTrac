const clientId = "8211a06954d64955bf6713697deef133"; // Replace with your actual client ID
const redirectUri = "https://spoti-trac.vercel.app/home"; // Updated for local testing

// Redirect to Spotify to start OAuth
export async function redirectToAuthCodeFlow() {
    console.log("Initiating Spotify OAuth flow...");
    const verifier = generateCodeVerifier(128);
    const challenge = await generateCodeChallenge(verifier);

    localStorage.setItem("verifier", verifier);
    console.log("Code verifier stored:", verifier);

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("response_type", "code");
    params.append("redirect_uri", redirectUri);
    params.append("scope", "user-read-private user-read-email playlist-read-private");
    params.append("code_challenge_method", "S256");
    params.append("code_challenge", challenge);

    const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
    console.log("Redirecting to Spotify auth URL:", authUrl);
    window.location = authUrl;
}

// Exchange code for access token and save it
export async function getAccessToken(code) {
    console.log("Exchanging code for access token:", code);
    const verifier = localStorage.getItem("verifier");
    console.log("Retrieved code verifier:", verifier);
    if (!verifier) {
        console.error("No code verifier found in localStorage");
        throw new Error("Missing code verifier");
    }

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", redirectUri);
    params.append("code_verifier", verifier);

    try {
        console.log("Sending token request to Spotify...");
        const result = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });

        console.log("Token response status:", result.status);
        const data = await result.json();
        console.log("Token response data:", data);

        if (data.error) {
            console.error("Token request error:", data.error, data.error_description);
            throw new Error(data.error_description || "Failed to get access token");
        }

        if (data.access_token) {
            localStorage.setItem('access_token', data.access_token);
            console.log("Access token stored:", data.access_token);
        } else {
            console.error("No access token in response");
            throw new Error("No access token received");
        }

        return data.access_token;
    } catch (err) {
        console.error("Error in getAccessToken:", err);
        throw err;
    }
}

// Helper: Get user profile
export async function fetchSpotifyProfile() {
    const accessToken = localStorage.getItem('access_token');
    console.log("Fetching Spotify profile with token:", accessToken);
    if (!accessToken) {
        console.error('No access token found for profile fetch');
        return null;
    }

    try {
        console.log("Sending profile request to Spotify...");
        const response = await fetch('https://api.spotify.com/v1/me', {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        console.log("Profile response status:", response.status);
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Spotify profile fetch error:', response.status, response.statusText, errorData);
            return null;
        }

        const data = await response.json();
        console.log("Profile data received:", data);
        return data;
    } catch (err) {
        console.error("Error in fetchSpotifyProfile:", err);
        return null;
    }
}

// Helper: Get user playlists
export async function fetchUserPlaylists() {
    const accessToken = localStorage.getItem('access_token');
    console.log("Fetching user playlists with token:", accessToken);
    if (!accessToken) {
        console.error('No access token found for playlists fetch');
        return null;
    }

    try {
        console.log("Sending playlists request to Spotify...");
        const response = await fetch('https://api.spotify.com/v1/me/playlists', {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        console.log("Playlists response status:", response.status);
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Spotify playlists fetch error:', response.status, response.statusText, errorData);
            return null;
        }

        const data = await response.json();
        console.log("Playlists data received:", data);
        return data;
    } catch (err) {
        console.error("Error in fetchUserPlaylists:", err);
        return null;
    }
}

// Helper functions for PKCE
function generateCodeVerifier(length) {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    console.log("Generated code verifier:", text);
    return text;
}

async function generateCodeChallenge(codeVerifier) {
    console.log("Generating code challenge for verifier:", codeVerifier);
    const data = new TextEncoder().encode(codeVerifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    console.log("Generated code challenge:", challenge);
    return challenge;
}

// Get tracks of a specific playlist
export async function fetchPlaylistTracks(playlistId) {
    const accessToken = localStorage.getItem('access_token');
    console.log("Fetching tracks for playlist:", playlistId, "with token:", accessToken);
    if (!accessToken) {
        console.error('No access token found for tracks fetch');
        return null;
    }

    try {
        console.log("Sending tracks request to Spotify...");
        const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/tracks`, {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        console.log("Tracks response status:", response.status);
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Spotify playlist tracks fetch error:', response.status, response.statusText, errorData);
            return null;
        }

        const data = await response.json();
        console.log("Tracks data received:", data);
        return data;
    } catch (err) {
        console.error("Error in fetchPlaylistTracks:", err);
        return null;
    }
}