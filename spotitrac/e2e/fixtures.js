// Shared helpers: a fake Spotify (Web API and accounts service) and account set-up through the
// real SpotiTrac API.
const { test: base, expect } = require('@playwright/test');

// localhost, like the app: the session cookie is SameSite=Lax, and 127.0.0.1 would be another site.
const API = 'http://localhost:5055';
const SESSION_COOKIE = 'spotitrac_session';
// The API refuses writes without this header (cross-site request forgery check).
const CSRF = { 'X-Requested-With': 'SpotiTrac' };

const PLAYLISTS = [
  ['pl-commute', 'Late Night Commute', 24],
  ['pl-spring', 'Spring Playlist', 31],
  ['pl-focus', 'Express to Focus', 18],
  ['pl-saturday', 'Saturday Platform', 40],
].map(([id, name, total]) => ({
  id,
  name,
  images: [],
  tracks: { total },
  external_urls: { spotify: `https://open.spotify.com/playlist/${id}` },
}));

const TRACKS = [
  ['tr-downtown', 'Downtown Local', 'The Transfers', 221000],
  ['tr-gap', 'Mind the Gap', 'Signal Problems', 178000],
  ['tr-rail', 'Third Rail', 'Platform 9', 252000],
].map(([id, name, artist, ms]) => ({
  track: {
    id,
    type: 'track',
    name,
    duration_ms: ms,
    artists: [{ name: artist }],
    album: { name: 'Album', images: [] },
    external_urls: { spotify: `https://open.spotify.com/track/${id}` },
  },
}));
// A local file: Spotify returns it without an id. The app must skip it, not crash.
TRACKS.push({ track: { id: null, type: 'track', name: 'Local file', artists: [] } });

const PROFILE = {
  id: 'spotify-rider',
  display_name: 'trackrider',
  images: [],
  external_urls: { spotify: 'https://open.spotify.com/user/spotify-rider' },
};

async function mockSpotify(page) {
  await page.route('https://api.spotify.com/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const p = url.pathname;
    if (p === '/v1/me') return route.fulfill({ json: PROFILE });
    if (p === '/v1/me/playlists') return route.fulfill({ json: { items: PLAYLISTS } });
    const tracks = p.match(/^\/v1\/playlists\/([^/]+)\/tracks$/);
    if (tracks) return route.fulfill({ json: { items: TRACKS } });
    const one = p.match(/^\/v1\/playlists\/([^/]+)$/);
    if (one) {
      const pl = PLAYLISTS.find((x) => x.id === one[1]);
      return pl ? route.fulfill({ json: pl }) : route.fulfill({ status: 404, json: {} });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.route('https://accounts.spotify.com/api/token', (route) =>
    route.fulfill({ json: { access_token: 'sp-access', refresh_token: 'sp-refresh', expires_in: 3600 } }),
  );
  // Never load the real embed player in tests.
  await page.route('https://open.spotify.com/**', (route) => route.fulfill({ body: '<html></html>', contentType: 'text/html' }));
}

let counter = 0;
function uniqueRider() {
  counter += 1;
  const id = `${Date.now().toString(36)}${counter}`;
  return { username: `rider${id}`, email: `rider${id}@example.com`, password: 'metrocard123' };
}

// Registers a rider through the real API and returns its session token, read from the cookie the
// server sets (the response body no longer carries it).
async function createRider(request, rider = uniqueRider()) {
  const res = await request.post(`${API}/auth/register`, { data: rider, headers: CSRF });
  expect(res.ok()).toBeTruthy();
  const cookie = res.headersArray().find((h) => h.name.toLowerCase() === 'set-cookie' && h.value.startsWith(`${SESSION_COOKIE}=`));
  expect(cookie, 'register sets the session cookie').toBeTruthy();
  const token = cookie.value.split(';')[0].slice(SESSION_COOKIE.length + 1);
  return { ...rider, token };
}

// Gives the browser the rider's session cookie and the app's signed-in flag.
async function addSession(page, token) {
  await page.context().addCookies([{ name: SESSION_COOKIE, value: token, url: API, httpOnly: true, sameSite: 'Lax' }]);
}

// Opens the app signed in to SpotiTrac, with or without a Spotify session.
async function signIn(page, token, { spotify = true } = {}) {
  await addSession(page, token);
  await page.addInitScript(
    ([withSpotify]) => {
      if (window.sessionStorage.getItem('seeded')) return;
      window.sessionStorage.setItem('seeded', '1');
      window.localStorage.setItem('signed_in', '1');
      if (withSpotify) {
        window.localStorage.setItem('access_token', 'sp-access');
        window.localStorage.setItem('refresh_token', 'sp-refresh');
        window.localStorage.setItem('token_expiry', String(Date.now() + 3600 * 1000));
      }
    },
    [spotify],
  );
}

const test = base.extend({
  page: async ({ page }, use) => {
    await mockSpotify(page);
    await use(page);
  },
});

module.exports = { test, expect, API, CSRF, SESSION_COOKIE, PLAYLISTS, TRACKS, addSession, createRider, signIn, uniqueRider };
