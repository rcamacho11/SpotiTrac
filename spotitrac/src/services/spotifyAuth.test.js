import {
  CODE_VERIFIER_KEY,
  STATE_KEY,
  base64UrlEncode,
  generateCodeVerifier,
  getAccessToken,
  getValidAccessToken,
  hasSpotifySession,
  logout,
  toPlaylist,
  toTracks,
} from './spotifyAuth';

afterEach(() => {
  delete global.fetch;
});

test('code verifiers use only PKCE characters and differ each time', () => {
  const a = generateCodeVerifier(128);
  expect(a).toHaveLength(128);
  expect(a).toMatch(/^[A-Za-z0-9\-._~]+$/);
  expect(generateCodeVerifier(128)).not.toBe(a);
});

test('base64UrlEncode is URL safe and unpadded', () => {
  expect(base64UrlEncode(new Uint8Array([251, 255, 191]))).toBe('-_-_');
  expect(base64UrlEncode(new Uint8Array([1]))).toBe('AQ');
});

test('toTracks skips local files, removed songs and podcast episodes', () => {
  const items = [
    { track: null },
    { track: { id: null, name: 'Local file' } },
    { track: { id: 'ep', type: 'episode', name: 'Podcast' } },
    {
      track: {
        id: 't1',
        type: 'track',
        name: 'Downtown Local',
        artists: [{ name: 'The Transfers' }, { name: 'Guest' }],
        album: { name: 'Uptown', images: [{ url: 'img.jpg' }] },
        external_urls: { spotify: 'https://open.spotify.com/track/t1' },
        duration_ms: 221000,
      },
    },
  ];
  expect(toTracks(items)).toEqual([
    {
      id: 't1',
      link: 'https://open.spotify.com/track/t1',
      title: 'Downtown Local',
      artist: 'The Transfers, Guest',
      album: 'Uptown',
      image: 'img.jpg',
      durationMs: 221000,
    },
  ]);
  expect(toTracks(undefined)).toEqual([]);
});

test('toPlaylist keeps the song count', () => {
  expect(toPlaylist({ id: 'p', name: 'Commute', tracks: { total: 24 }, images: [] })).toMatchObject({
    id: 'p',
    title: 'Commute',
    trackCount: 24,
    image: null,
  });
});

describe('getAccessToken', () => {
  const tokenResponse = () =>
    vi.fn().mockResolvedValue({ ok: true, json: async () => ({ access_token: 'sp-1', refresh_token: 'r-1', expires_in: 3600 }) });

  test('exchanges a code once even when called twice (React StrictMode)', async () => {
    localStorage.setItem(CODE_VERIFIER_KEY, 'verifier');
    localStorage.setItem(STATE_KEY, 'st');
    global.fetch = tokenResponse();
    const [a, b] = await Promise.all([getAccessToken('code-1', 'st'), getAccessToken('code-1', 'st')]);
    expect(a).toBe('sp-1');
    expect(b).toBe('sp-1');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('access_token')).toBe('sp-1');
    expect(localStorage.getItem(CODE_VERIFIER_KEY)).toBeNull();
    // It must not touch the SpotiTrac session.
    expect(localStorage.getItem('signed_in')).toBeNull();
  });

  test('rejects a callback whose state does not match', async () => {
    localStorage.setItem(CODE_VERIFIER_KEY, 'verifier');
    localStorage.setItem(STATE_KEY, 'expected');
    global.fetch = tokenResponse();
    await expect(getAccessToken('code-2', 'forged')).rejects.toThrow(/did not match/);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

test('getValidAccessToken refreshes an expired token', async () => {
  localStorage.setItem('access_token', 'old');
  localStorage.setItem('refresh_token', 'r-1');
  localStorage.setItem('token_expiry', String(Date.now() - 1000));
  global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ access_token: 'fresh', expires_in: 3600 }) });
  expect(await getValidAccessToken()).toBe('fresh');
});

test('logout clears both the SpotiTrac and Spotify sessions', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = vi.fn().mockResolvedValue({ ok: true });
  localStorage.setItem('access_token', 'sp');
  localStorage.setItem('refresh_token', 'r');
  expect(hasSpotifySession()).toBe(true);
  await logout();
  expect(hasSpotifySession()).toBe(false);
  expect(localStorage.getItem('signed_in')).toBeNull();
  expect(global.fetch.mock.calls[0][0]).toMatch(/\/auth\/logout$/);
});
