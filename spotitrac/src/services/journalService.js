// Journal entries, stored by the backend against the logged-in SpotiTrac user.
import { apiFetch } from './api';

export async function addJournalEntry(entryData) {
  const data = await apiFetch('/journal/entry', { method: 'POST', body: entryData });
  return data.entry;
}

export async function getJournalEntriesForTrack(trackId) {
  const data = await apiFetch(`/journal/entries/${encodeURIComponent(trackId)}`);
  return data.entries || [];
}

// Entries for many tracks in one request, grouped by track id: { [trackId]: entry[] }.
export async function getJournalEntriesForTracks(trackIds) {
  const ids = [...new Set(trackIds.filter(Boolean))];
  if (ids.length === 0) return {};
  const query = new URLSearchParams({ track_ids: ids.join(',') });
  const data = await apiFetch(`/journal/entries?${query}`);
  const grouped = {};
  ids.forEach((id) => { grouped[id] = []; });
  (data.entries || []).forEach((entry) => {
    (grouped[entry.track_id] = grouped[entry.track_id] || []).push(entry);
  });
  return grouped;
}

// Totals, counts per playlist, the most journaled songs and the latest entries.
export async function getJournalSummary() {
  const data = await apiFetch('/journal/summary');
  return {
    totalEntries: data.total_entries || 0,
    songsJournaled: data.songs_journaled || 0,
    byPlaylist: data.by_playlist || {},
    topTracks: data.top_tracks || [],
    recent: data.recent || [],
    streak: data.streak || 0,
  };
}

export async function getTopJournaledTracks() {
  const data = await apiFetch('/journal/top-tracks');
  return data.top_tracks || [];
}
