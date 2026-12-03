// Spotify sign-in (Authorization Code with PKCE) and the Web API calls SpotiTrac makes.
import { apiFetch, hasSession, logoutSession } from './api';

const clientId = import.meta.env.REACT_APP_SPOTIFY_CLIENT_ID || '8211a06954d64955bf6713697deef133';
const redirectUri = import.meta.env.REACT_APP_SPOTIFY_REDIRECT_URI || 'http://127.0.0.1:3000/home';
const SCOPES = 'user-read-private user-read-email playlist-read-private';

export const CODE_VERIFIER_KEY = 'spotify_code_verifier';
export const STATE_KEY = 'spotify_auth_state';
const SPOTIFY_KEYS = ['access_token', 'refresh_token', 'token_expiry', 'spotify_user_id', CODE_VERIFIER_KEY, STATE_KEY, 'verifier'];

// PKCE helpers
const POSSIBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';

export function generateCodeVerifier(length = 128) {
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  let text = '';
  for (let i = 0; i < length; i += 1) text += POSSIBLE[bytes[i] % POSSIBLE.length];
  return text;
}

export function base64UrlEncode(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function generateCodeChallenge(codeVerifier) {
  const data = new TextEncoder().encode(codeVerifier);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

export async function redirectToAuthCodeFlow() {
  const verifier = generateCodeVerifier(128);
  const challenge = await generateCodeChallenge(verifier);
  const state = generateCodeVerifier(16);
  localStorage.setItem(CODE_VERIFIER_KEY, verifier);
  localStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
  });
  window.location.assign(`https://accounts.spotify.com/authorize?${params}`);
}

// React StrictMode runs effects twice in development. A code can only be exchanged once, so the
// second caller gets the first caller's promise instead of a failed second exchange.
const exchanges = new Map();

export function getAccessToken(code, state) {
  if (!exchanges.has(code)) {
    exchanges.set(code, exchangeCode(code, state));
  }
  return exchanges.get(code);
}

async function exchangeCode(code, state) {
  const expectedState = localStorage.getItem(STATE_KEY);
  if (expectedState && state !== expectedState) {
    throw new Error('Spotify sign-in did not match this browser. Please try again.');
  }
  const verifier = localStorage.getItem(CODE_VERIFIER_KEY);
  if (!verifier) {
    throw new Error('Spotify sign-in expired. Please connect again.');
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });
  if (!response.ok) {
    throw new Error(`Spotify token request failed: ${response.status}`);
  }
  const data = await response.json();
  if (!data.access_token) throw new Error('Spotify did not return an access token.');
  storeTokenData(data);
  localStorage.removeItem(CODE_VERIFIER_KEY);
  localStorage.removeItem(STATE_KEY);
  return data.access_token;
}

export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) throw new Error('No refresh token available');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, grant_type: 'refresh_token', refresh_token: refreshToken }),
  });
  if (!response.ok) {
    clearSpotifyTokens();
    throw new Error(`Spotify refresh failed: ${response.status}`);
  }
  const data = await response.json();
  if (data.access_token) storeTokenData(data);
  return data.access_token;
}

function storeTokenData(data) {
  localStorage.setItem('access_token', data.access_token);
  const expiresIn = data.expires_in || 3600;
  localStorage.setItem('token_expiry', String(Date.now() + expiresIn * 1000));
  if (data.refresh_token) localStorage.setItem('refresh_token', data.refresh_token);
}

export function clearSpotifyTokens() {
  SPOTIFY_KEYS.forEach((k) => localStorage.removeItem(k));
}

export function hasSpotifySession() {
  return Boolean(localStorage.getItem('access_token') || localStorage.getItem('refresh_token'));
}

export function isTokenExpired() {
  const expiry = Number(localStorage.getItem('token_expiry'));
  // A minute of slack so a token does not expire mid-request.
  return !expiry || Date.now() > expiry - 60 * 1000;
}

export async function getValidAccessToken() {
  const token = localStorage.getItem('access_token');
  if (token && !isTokenExpired()) return token;
  try {
    return await refreshAccessToken();
  } catch {
    clearSpotifyTokens();
    throw new Error('Your Spotify session expired. Please connect again.');
  }
}

async function spotifyGet(url, what) {
  const token = await getValidAccessToken();
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    if (response.status === 401) clearSpotifyTokens();
    throw new Error(`${what} request failed: ${response.status}`);
  }
  return response.json();
}

export async function fetchSpotifyProfile() {
  const data = await spotifyGet('https://api.spotify.com/v1/me', 'Profile');
  if (data?.id) localStorage.setItem('spotify_user_id', data.id);
  return data;
}

export function fetchUserPlaylists() {
  return spotifyGet('https://api.spotify.com/v1/me/playlists?limit=50', 'Playlists');
}

export function fetchPlaylist(playlistId) {
  return spotifyGet(
    `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}?fields=id,name,images,external_urls,tracks.total,owner.display_name`,
    'Playlist',
  );
}

export function fetchPlaylistTracks(playlistId) {
  return spotifyGet(
    `https://api.spotify.com/v1/playlists/${encodeURIComponent(playlistId)}/tracks?limit=100`,
    'Playlist tracks',
  );
}

// Spotify playlist JSON -> what the screens use.
export function toPlaylist(item) {
  return {
    id: item.id,
    title: item.name,
    link: item.external_urls?.spotify || '',
    image: item.images?.[0]?.url || null,
    trackCount: item.tracks?.total ?? 0,
  };
}

// Spotify playlist-track items -> tracks. Local files and removed songs come back with
// `track: null` or without an id; those are skipped.
export function toTracks(items = []) {
  return items
    .map((it) => it?.track)
    .filter((t) => t && t.id && t.type !== 'episode')
    .map((t) => ({
      id: t.id,
      link: t.external_urls?.spotify || '',
      title: t.name,
      artist: (t.artists || []).map((a) => a.name).join(', '),
      album: t.album?.name || '',
      image: t.album?.images?.[0]?.url || null,
      durationMs: t.duration_ms,
    }));
}

export async function linkSpotifyWithBackend(spotifyId) {
  if (!hasSession()) return null;
  return apiFetch('/auth/link-spotify', { method: 'POST', body: { spotify_id: spotifyId } }).catch(() => null);
}

// Ends both sessions: SpotiTrac's and Spotify's.
export function logout() {
  clearSpotifyTokens();
  return logoutSession();
}
