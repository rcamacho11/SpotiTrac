const clientId = "8211a06954d64955bf6713697deef133";
const redirectUri = "http://127.0.0.1:3000/home";

// Start the Spotify OAuth flow
export async function redirectToAuthCodeFlow() {
    const verifier = generateCodeVerifier(128);
    const challenge = await generateCodeChallenge(verifier);

    localStorage.setItem("verifier", verifier);

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("response_type", "code");
    params.append("redirect_uri", redirectUri);
    params.append("scope", "user-read-private user-read-email playlist-read-private");
    params.append("code_challenge_method", "S256");
    params.append("code_challenge", challenge);
    params.append("show_dialog", "true"); // Optional: forces login dialog

    window.location = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// Exchange authorization code for access token
export async function getAccessToken(code) {
    const verifier = localStorage.getItem("verifier");
    if (!verifier) {
        console.error("No code verifier found in localStorage.");
        throw new Error("Code verifier missing.");
    }

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", redirectUri);
    params.append("code_verifier", verifier);

    console.log("Sending token request with params:", params.toString());

    const result = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
    });

    const data = await result.json();
    console.log("Access token response:", data);

    if (!result.ok) {
        console.error(
            "Failed to fetch access token:",
            result.status,
            data.error,
            data.error_description
        );
        throw new Error(data.error_description || "Failed to fetch access token");
    }

    if (data.access_token) {
        localStorage.setItem("access_token", data.access_token);
    }

    return data.access_token;
}

// Get user profile
export async function fetchSpotifyProfile() {
    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
        console.error("No access token found.");
        return null;
    }

    const response = await fetch("https://api.spotify.com/v1/me", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) {
        console.error(
            "Spotify profile fetch error:",
            response.status,
            response.statusText
        );
        return null;
    }

    const data = await response.json();
    if (data?.id) {
        localStorage.setItem("spotify_user_id", data.id);
    }

    return data;
}

// Get user playlists
export async function fetchUserPlaylists() {
    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
        console.error("No access token found.");
        return null;
    }

    const response = await fetch("https://api.spotify.com/v1/me/playlists", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) {
        console.error(
            "Spotify playlists fetch error:",
            response.status,
            response.statusText
        );
        return null;
    }

    const data = await response.json();
    return data;
}

// PKCE helper functions
function generateCodeVerifier(length) {
    let text = "";
    const possible =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}

async function generateCodeChallenge(codeVerifier) {
    const data = new TextEncoder().encode(codeVerifier);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

// Get tracks of a specific playlist
export async function fetchPlaylistTracks(playlistId) {
    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
        console.error("No access token found.");
        return null;
    }

    const response = await fetch(
        `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    if (!response.ok) {
        console.error(
            "Spotify playlist tracks fetch error:",
            response.status,
            response.statusText
        );
        return null;
    }

    const data = await response.json();
    return data;
}