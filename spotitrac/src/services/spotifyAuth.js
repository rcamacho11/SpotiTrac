// Simplified Spotify Auth Service with fixed redirect URI

const clientId = "8211a06954d64955bf6713697deef133";
const redirectUri = "http://10.56.175.91:3000"; // Fixed redirect URI as requested

// PKCE Helper Functions
function generateCodeVerifier(length) {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}

async function generateCodeChallenge(codeVerifier) {
    const data = new TextEncoder().encode(codeVerifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode.apply(null, [...new Uint8Array(digest)]))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

// Auth Flow Functions
export async function redirectToAuthCodeFlow() {
    try {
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
        
        window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
    } catch (error) {
        console.error("Error initiating Spotify auth flow:", error);
        throw error;
    }
}

export async function getAccessToken(code) {
    try {
        const verifier = localStorage.getItem("verifier");
        if (!verifier) {
            console.error("No verifier found in localStorage");
            throw new Error("Authentication flow corrupted - missing verifier");
        }
        
        const params = new URLSearchParams();
        params.append("client_id", clientId);
        params.append("grant_type", "authorization_code");
        params.append("code", code);
        params.append("redirect_uri", redirectUri);
        params.append("code_verifier", verifier);
        
        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Token request failed: ${response.status} - ${errorText}`);
        }
        
        const data = await response.json();
        
        if (data.access_token) {
            storeTokenData(data);
        }
        
        return data.access_token || data;
    } catch (error) {
        console.error('Error getting access token:', error);
        throw error;
    }
}

export async function refreshAccessToken() {
    try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }
        
        const params = new URLSearchParams();
        params.append("client_id", clientId);
        params.append("grant_type", "refresh_token");
        params.append("refresh_token", refreshToken);
        
        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Refresh token request failed: ${response.status} - ${errorText}`);
        }
        
        const data = await response.json();
        
        if (data.access_token) {
            storeTokenData(data);
        }
        
        return data.access_token;
    } catch (error) {
        console.error('Error refreshing access token:', error);
        clearTokenData();
        throw error;
    }
}

// Centralized function to store token data
function storeTokenData(data) {
    localStorage.setItem('access_token', data.access_token);
    
    // Calculate token expiry time
    const expiresIn = data.expires_in || 3600;
    const expiryTime = new Date().getTime() + expiresIn * 1000;
    localStorage.setItem('token_expiry', expiryTime.toString());
    
    // Store refresh token if provided
    if (data.refresh_token) {
        localStorage.setItem('refresh_token', data.refresh_token);
    }
}

function clearTokenData() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('token_expiry');
    localStorage.removeItem('verifier');
}

export function isTokenExpired() {
    const expiryTime = localStorage.getItem('token_expiry');
    if (!expiryTime) return true;
    return new Date().getTime() > parseInt(expiryTime);
}

export async function getValidAccessToken() {
    let token = localStorage.getItem('access_token');
    
    if (!token || isTokenExpired()) {
        try {
            token = await refreshAccessToken();
        } catch (refreshError) {
            console.error('Failed to refresh token:', refreshError);
            clearTokenData();
            throw new Error('Session expired. Please log in again.');
        }
    }
    
    return token;
}

// API Functions
export async function fetchSpotifyProfile() {
    try {
        const token = await getValidAccessToken();
        const response = await fetch('https://api.spotify.com/v1/me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unauthorized - token may have expired');
            }
            const errorText = await response.text();
            throw new Error(`Profile request failed: ${response.status} - ${errorText}`);
        }
        
        const data = await response.json();
        if (data?.id) {
            localStorage.setItem('spotify_user_id', data.id);
            
            // Optionally, you could link Spotify account with backend here
            // await linkSpotifyWithBackend(data.id);
        }
        return data;
    } catch (error) {
        console.error('Error fetching profile:', error);
        throw error;
    }
}

export async function fetchUserPlaylists() {
    try {
        const token = await getValidAccessToken();
        const response = await fetch('https://api.spotify.com/v1/me/playlists?limit=50', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unauthorized - token may have expired');
            }
            const errorText = await response.text();
            throw new Error(`Playlists request failed: ${response.status} - ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching playlists:', error);
        throw error;
    }
}

export async function fetchPlaylistTracks(playlistId) {
    try {
        const token = await getValidAccessToken();
        const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unauthorized - token may have expired');
            }
            const errorText = await response.text();
            throw new Error(`Playlist tracks request failed: ${response.status} - ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching playlist tracks:', error);
        throw error;
    }
}

// Get track details by ID
export async function getTrackDetails(trackId) {
    try {
        const token = await getValidAccessToken();
        const response = await fetch(`https://api.spotify.com/v1/tracks/${trackId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Track details request failed: ${response.status} - ${errorText}`);
        }
        
        const track = await response.json();
        
        return {
            id: track.id,
            name: track.name,
            artist: track.artists.map(a => a.name).join(', '),
            album: track.album?.name || "Unknown album",
            duration: track.duration_ms,
            imageUrl: track.album?.images?.[0]?.url || null,
            external_url: track.external_urls?.spotify || null,
            preview_url: track.preview_url
        };
    } catch (error) {
        console.error('Error fetching track details:', error);
        throw error;
    }
}

// Link Spotify ID with backend user account
export async function linkSpotifyWithBackend(spotifyId) {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    
    try {
        const response = await fetch(`${apiUrl}/auth/link-spotify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            credentials: 'include',
            body: JSON.stringify({ spotify_id: spotifyId })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Failed to link Spotify account");
        }
        
        return await response.json();
    } catch (error) {
        console.error("Error linking Spotify account:", error);
        throw error;
    }
}

// Logout Function
export function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('token_expiry');
    localStorage.removeItem('spotify_user_id');
    localStorage.removeItem('verifier');
    localStorage.removeItem('token');
    window.location.href = '/';
}