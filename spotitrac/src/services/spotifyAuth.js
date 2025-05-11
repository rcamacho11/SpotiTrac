// src/services/spotifyAuth.js
const clientId = "8211a06954d64955bf6713697deef133";
const redirectUri = "http://127.0.0.1:3000/callback";

export async function redirectToAuthCodeFlow() {
    console.log('Starting Spotify auth flow');
    const verifier = generateCodeVerifier(128);
    const challenge = await generateCodeChallenge(verifier);

    localStorage.setItem("verifier", verifier);
    console.log('Stored code_verifier:', verifier);

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("response_type", "code");
    params.append("redirect_uri", redirectUri);
    params.append("scope", "user-read-private user-read-email playlist-read-private");
    params.append("code_challenge_method", "S256");
    params.append("code_challenge", challenge);
    params.append("show_dialog", "true");

    const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
    console.log('Redirecting to:', authUrl);
    window.location = authUrl;
}

export async function getAccessToken(code) {
    console.log('Fetching access token with code:', code);
    const verifier = localStorage.getItem("verifier");
    if (!verifier) {
        console.error('No code verifier found in localStorage');
        return null;
    }

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", redirectUri);
    params.append("code_verifier", verifier);

    try {
        const result = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });

        const data = await result.json();
        console.log('Access token response:', JSON.stringify(data, null, 2));

        if (!result.ok) {
            console.error('Failed to fetch access token:', result.status, JSON.stringify(data, null, 2));
            return null;
        }

        if (data.access_token) {
            localStorage.setItem('access_token', data.access_token);
            console.log('Stored access_token:', data.access_token);
        }

        return data.access_token;
    } catch (err) {
        console.error('Error fetching access token:', err);
        return null;
    }
}

export async function fetchSpotifyProfile() {
    const accessToken = localStorage.getItem('access_token');
    console.log('Fetching profile with access_token:', accessToken ? 'Present' : 'Missing');
    if (!accessToken) {
        console.error('No access token found.');
        return null;
    }

    try {
        const response = await fetch('https://api.spotify.com/v1/me', {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        if (!response.ok) {
            console.error('Spotify profile fetch error:', response.status, response.statusText);
            const errorData = await response.json();
            console.error('Error details:', JSON.stringify(errorData, null, 2));
            return null;
        }

        const data = await response.json();
        console.log('Profile fetched:', JSON.stringify(data, null, 2));
        return data;
    } catch (err) {
        console.error('Error fetching profile:', err);
        return null;
    }
}

export async function fetchUserPlaylists() {
    const accessToken = localStorage.getItem('access_token');
    console.log('Fetching playlists with access_token:', accessToken ? 'Present' : 'Missing');

    if (!accessToken) {
        console.error('No access token found.');
        return null;
    }

    try {
        const response = await fetch('https://api.spotify.com/v1/me/playlists', {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        if (!response.ok) {
            console.error('Spotify playlists fetch error:', response.status, response.statusText);
            const errorData = await response.json();
            console.error('Error details:', JSON.stringify(errorData, null, 2));
            return null;
        }

        const data = await response.json();
        console.log('Playlists fetched:', JSON.stringify(data, null, 2));
        return data;
    } catch (err) {
        console.error('Network error fetching playlists:', err);
        return null;
    }


}

export const fetchFollowingArtists = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) throw new Error('No access token');
    const response = await fetch('https://api.spotify.com/v1/me/following?type=artist', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  };
  

export async function fetchPlaylistTracks(playlistId) {
    const accessToken = localStorage.getItem('access_token');
    console.log('Fetching tracks for playlist:', playlistId, 'with access_token:', accessToken ? 'Present' : 'Missing');

    if (!accessToken) {
        console.error('No access token found.');
        return null;
    }

    try {
        const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/tracks`, {
            headers: {
                Authorization: 'Bearer ' + accessToken
            }
        });

        if (!response.ok) {
            console.error('Spotify playlist tracks fetch error:', response.status, response.statusText);
            const errorData = await response.json();
            console.error('Error details:', JSON.stringify(errorData, null, 2));
            return null;
        }

        const data = await response.json();
        console.log('Tracks fetched:', JSON.stringify(data, null, 2));
        return data;
    } catch (err) {
        console.error('Error fetching playlist tracks:', err);
        return null;
    }
}

function generateCodeVerifier(length) {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}

async function generateCodeChallenge(codeVerifier) {
    const data = new TextEncoder().encode(codeVerifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}