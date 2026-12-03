// Spotify profile, playlists and the journal summary, loaded once and shared by every signed-in
// screen (toolbar, rider card, home, playlists, profile, share).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchSpotifyProfile,
  fetchUserPlaylists,
  getAccessToken,
  hasSpotifySession,
  linkSpotifyWithBackend,
  toPlaylist,
} from '../services/spotifyAuth';
import { getJournalSummary } from '../services/journalService';
import { parseApiDate } from '../lib/format';
import { fetchCurrentUser, hasSession } from '../services/api';

const LibraryContext = createContext(null);

const EMPTY_SUMMARY = { totalEntries: 0, songsJournaled: 0, byPlaylist: {}, topTracks: [], recent: [] };

export function LibraryProvider({ children, onSpotifyConnected, onSessionExpired }) {
  // spotify: 'loading' while we find out, 'disconnected' with no Spotify session, 'ready', 'error'.
  const [spotify, setSpotify] = useState(() => (hasSpotifySession() || hasCallbackCode() ? 'loading' : 'disconnected'));
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const connectedRef = useRef(onSpotifyConnected);
  connectedRef.current = onSpotifyConnected;
  const expiredRef = useRef(onSessionExpired);
  expiredRef.current = onSessionExpired;
  // The query string we were opened with. Read once: StrictMode runs the effect twice, and the
  // second run must still see the ?code= that the first run removed from the address bar.
  const initialSearch = useRef(window.location.search);

  const loadSummary = useCallback(async () => {
    if (!hasSession()) return;
    try {
      setSummary(await getJournalSummary());
    } catch (err) {
      if (err.status === 401) expiredRef.current?.();
      // The journal is optional for browsing: keep the screens usable without it.
      console.warn('Journal summary unavailable:', err.message);
    }
  }, []);

  const loadSpotify = useCallback(async (search = '') => {
    setError(null);
    try {
      const params = new URLSearchParams(search);
      const code = params.get('code');
      const authError = params.get('error');
      if (code || authError) {
        // Drop ?code=&state= from the address bar so a reload does not reuse it.
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      if (authError) throw new Error('Spotify access was not granted.');
      if (code) {
        await getAccessToken(code, params.get('state'));
        connectedRef.current?.();
      }
      if (!hasSpotifySession()) {
        setSpotify('disconnected');
        return;
      }
      setSpotify('loading');
      const [me, lists] = await Promise.all([fetchSpotifyProfile(), fetchUserPlaylists()]);
      setProfile(me);
      setPlaylists((lists?.items || []).filter(Boolean).map(toPlaylist));
      setSpotify('ready');
      if (code && me?.id) linkSpotifyWithBackend(me.id).catch(() => {});
    } catch (err) {
      console.error('Spotify error:', err);
      setError(err.message || 'Could not reach Spotify.');
      setSpotify(hasSpotifySession() ? 'error' : 'disconnected');
    }
  }, []);

  useEffect(() => {
    loadSpotify(initialSearch.current);
    loadSummary();
    if (hasSession()) {
      fetchCurrentUser()
        .then(setUser)
        .catch((err) => {
          if (err.status === 401) expiredRef.current?.();
        });
    }
  }, [loadSpotify, loadSummary]);

  const value = useMemo(() => {
    const playlistById = Object.fromEntries(playlists.map((p) => [p.id, p]));
    const topPlaylist = playlists
      .map((p) => ({ ...p, entries: summary.byPlaylist[p.id] || 0 }))
      .sort((a, b) => b.entries - a.entries)[0] || null;
    const rider = {
      name: profile?.display_name || user?.username || 'rider',
      image: profile?.images?.[0]?.url || null,
      since: user?.created_at ? formatMonth(user.created_at) : null,
    };
    return {
      spotify,
      error,
      profile,
      user,
      rider,
      playlists,
      playlistById,
      summary,
      topPlaylist: topPlaylist && topPlaylist.entries > 0 ? topPlaylist : null,
      entriesFor: (playlistId) => summary.byPlaylist[playlistId] || 0,
      reload: () => loadSpotify(),
      reloadSummary: loadSummary,
      disconnect: () => {
        setProfile(null);
        setPlaylists([]);
        setSpotify('disconnected');
      },
    };
  }, [spotify, error, profile, user, playlists, summary, loadSpotify, loadSummary]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

function formatMonth(iso) {
  const d = parseApiDate(iso);
  return d ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null;
}

function hasCallbackCode() {
  return new URLSearchParams(window.location.search).has('code');
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside <LibraryProvider>');
  return ctx;
}

// For tests and stories: provide a fixed library value.
export function LibraryTestProvider({ value, children }) {
  const full = {
    spotify: 'ready',
    error: null,
    profile: null,
    user: null,
    rider: { name: 'trackrider', image: null, since: 'Oct 2026' },
    playlists: [],
    playlistById: {},
    summary: EMPTY_SUMMARY,
    topPlaylist: null,
    entriesFor: () => 0,
    reload: () => {},
    reloadSummary: () => {},
    disconnect: () => {},
    ...value,
  };
  if (!value?.playlistById) full.playlistById = Object.fromEntries(full.playlists.map((p) => [p.id, p]));
  return <LibraryContext.Provider value={full}>{children}</LibraryContext.Provider>;
}
