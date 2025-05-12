const clientId = "8211a06954d64955bf6713697deef133";
const redirectUri = "https://spoti-trac.vercel.app/home";

const CODE_VERIFIER_KEY = "spotify_code_verifier"; // Using a consistent key name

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

    // Clear any existing verifier to start fresh
    localStorage.removeItem(CODE_VERIFIER_KEY);
    
    const verifier = generateCodeVerifier(128);
    const challenge = await generateCodeChallenge(verifier);

    // localStorage.setItem("verifier", verifier);
    localStorage.setItem(CODE_VERIFIER_KEY, verifier);
    // For debugging
    console.log("Generated verifier:", verifier);
    console.log("Generated challenge:", challenge);

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("response_type", "code");
    params.append("redirect_uri", redirectUri);
    params.append("scope", "user-read-private user-read-email playlist-read-private");
    params.append("code_challenge_method", "S256");
    params.append("code_challenge", challenge);
    params.append("state", new Date().getTime().toString()); // Add state to prevent CSRF

    document.location = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function getAccessToken(code) {
    // const verifier = localStorage.getItem("verifier");
    const verifier = localStorage.getItem(CODE_VERIFIER_KEY);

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

    try {
        // Log the request details for debugging
        console.log("Token request body:", params.toString());

        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });

        if (!response.ok) {
            //throw new Error(`HTTP error! status: ${response.status}`);
            const errorText = await response.text();
            console.error("Token exchange error response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        const data = await response.json();
        
        if (data.access_token) {
            localStorage.setItem('access_token', data.access_token);
            const expiresIn = data.expires_in || 3600;
            const expiryTime = new Date().getTime() + expiresIn * 1000;
            localStorage.setItem('token_expiry', expiryTime.toString());
            
            if (data.refresh_token) {
                localStorage.setItem('refresh_token', data.refresh_token);
            }

            // Clear the verifier after successful token exchange
            localStorage.removeItem(CODE_VERIFIER_KEY);
        }

        return data;
    } catch (error) {
        console.error('Error getting access token:', error);
        throw error;
    }
}

export async function refreshAccessToken() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
        throw new Error('No refresh token available');
    }

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "refresh_token");
    params.append("refresh_token", refreshToken);

    try {
        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });

        if (!response.ok) {
            // throw new Error(`HTTP error! status: ${response.status}`);
            const errorText = await response.text();
            console.error("Token refresh error:", errorText);
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        const data = await response.json();
        
        if (data.access_token) {
            localStorage.setItem('access_token', data.access_token);
            const expiresIn = data.expires_in || 3600;
            const expiryTime = new Date().getTime() + expiresIn * 1000;
            localStorage.setItem('token_expiry', expiryTime.toString());
            
            if (data.refresh_token) {
                localStorage.setItem('refresh_token', data.refresh_token);
            }
        }

        return data.access_token;
    } catch (error) {
        console.error('Error refreshing access token:', error);
        throw error;
    }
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
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('token_expiry');
            throw new Error('Session expired. Please log in again.');
        }
    }
    
    return token;
}

// API Functions - Using the expected function names
export async function fetchSpotifyProfile() {
    try {
        const token = await getValidAccessToken();
        const response = await fetch('https://api.spotify.com/v1/me', {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (response.status === 401) {
            throw new Error('Unauthorized');
        }

        if (!response.ok) {
            //throw new Error(`HTTP error! status: ${response.status}`);
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        const data = await response.json();
        if (data?.id) {
            localStorage.setItem('spotify_user_id', data.id);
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
        const response = await fetch('https://api.spotify.com/v1/me/playlists', {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (response.status === 401) {
            throw new Error('Unauthorized');
        }

        if (!response.ok) {
            //throw new Error(`HTTP error! status: ${response.status}`);
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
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
        const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}/tracks`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
            //throw new Error(`HTTP error! status: ${response.status}`);
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching playlist tracks:', error);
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

    localStorage.removeItem(CODE_VERIFIER_KEY);

    window.location.href = '/';
}


// Helper function to handle the auth callback
export function handleAuthCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');
    
    if (error) {
        console.error("Auth error:", error);
        return { error };
    }
    
    if (!code) {
        return { error: "No code found in URL" };
    }
    
    return { code };
}