// Connecting Spotify: the redirect to Spotify, and the callback back to /home?code=…
const { test, expect, addSession, createRider, signIn } = require('./fixtures');

test('Continue sends you to Spotify with PKCE and state', async ({ page, request }) => {
  const rider = await createRider(request);
  await signIn(page, rider.token, { spotify: false });
  await page.route('https://accounts.spotify.com/authorize**', (route) => route.fulfill({ body: 'spotify login page' }));

  await page.goto('/home');
  await page.getByRole('button', { name: /continue/i }).click();
  await page.waitForURL(/accounts\.spotify\.com\/authorize/);
  const url = new URL(page.url());
  expect(url.searchParams.get('code_challenge_method')).toBe('S256');
  expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(url.searchParams.get('state')).toBeTruthy();
  expect(url.searchParams.get('redirect_uri')).toBe('http://localhost:3100/home');
});

test('the callback finishes sign-in once and cleans the address bar', async ({ page, request }) => {
  const rider = await createRider(request);
  let exchanges = 0;
  await page.route('https://accounts.spotify.com/api/token', (route) => {
    exchanges += 1;
    return route.fulfill({ json: { access_token: 'sp-access', refresh_token: 'sp-refresh', expires_in: 3600 } });
  });
  await addSession(page, rider.token);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('signed_in', '1');
    localStorage.setItem('spotify_code_verifier', 'v'.repeat(64));
    localStorage.setItem('spotify_auth_state', 'state-123');
  });

  await page.goto('/home?code=auth-code&state=state-123');
  await expect(page.getByRole('heading', { name: 'Welcome back, trackrider.' })).toBeVisible();
  await expect(page).toHaveURL(/\/home$/);
  // React StrictMode runs effects twice in development: the code must still be exchanged once.
  expect(exchanges).toBe(1);
  // Connecting Spotify must not end the SpotiTrac session.
  expect(await page.evaluate(() => localStorage.getItem('signed_in'))).toBe('1');
});

test('a callback with the wrong state is refused', async ({ page, request }) => {
  const rider = await createRider(request);
  await addSession(page, rider.token);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('signed_in', '1');
    localStorage.setItem('spotify_code_verifier', 'v'.repeat(64));
    localStorage.setItem('spotify_auth_state', 'expected');
  });
  await page.goto('/home?code=auth-code&state=forged');
  await expect(page.getByText(/did not match this browser/)).toBeVisible();
});
