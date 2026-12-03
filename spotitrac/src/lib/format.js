// Small pure helpers shared by the screens. Kept free of React so they are easy to unit test.

// Subway line colours from the design system (design/figma/lib.js), in the order playlists get them.
export const LINE_COLORS = [
  'line-blue',
  'line-orange',
  'express-blue',
  'line-purple',
  'line-green',
  'metro-yellow',
  'line-red',
];

// Fills light enough that text on them must be ink.
const LIGHT_FILLS = new Set(['metro-yellow', 'spotify']);

export function isLightFill(token) {
  return LIGHT_FILLS.has(token);
}

// A stable line for any id or name, so a playlist keeps its colour between visits.
export function lineFor(key) {
  const s = String(key ?? '');
  let hash = 0;
  for (let i = 0; i < s.length; i += 1) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return LINE_COLORS[hash % LINE_COLORS.length];
}

// The letter on a line bullet: the first letter or digit of the name.
export function bulletLetter(name) {
  const match = String(name ?? '').match(/[\p{L}\p{N}]/u);
  return match ? match[0].toUpperCase() : '?';
}

export function pluralize(count, singular, plural = `${singular}s`) {
  const n = Number(count) || 0;
  return `${n} ${n === 1 ? singular : plural}`;
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// "3:41" from milliseconds.
export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '';
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

// Timestamps from the API are ISO strings in UTC. Older rows were written without a zone,
// so a bare timestamp is read as UTC rather than local time.
export function parseApiDate(value) {
  if (value instanceof Date) return value;
  if (typeof value !== 'string' || !value) return null;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value);
  const d = new Date(hasZone ? value : `${value}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// "Nov 28, 2026 · 11:42 PM", or "Just now" in the first minute.
export function formatEntryTime(value, now = new Date()) {
  const d = parseApiDate(value);
  if (!d) return '';
  if (now - d >= 0 && now - d < 60 * 1000) return 'Just now';
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}

// "Nov 19"
export function formatShortDate(value) {
  const d = parseApiDate(value);
  return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
}

// The Spotify track id from a track object or an open.spotify.com link.
export function spotifyTrackId(track) {
  if (!track) return null;
  const fromLink = String(track.link || '').match(/\/track\/([A-Za-z0-9]+)/);
  return fromLink ? fromLink[1] : track.id || null;
}
