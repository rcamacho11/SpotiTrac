// Screenshots of every screen, to compare with the Figma exports in design/figma/exports.
// Off by default:  SCREENSHOTS=1 npm run test:e2e -- screens   → test-results/screens/*.png
const { test, expect, addSession, createRider, signIn, API, CSRF, SESSION_COOKIE } = require('./fixtures');

test.skip(!process.env.SCREENSHOTS, 'Set SCREENSHOTS=1 to capture screens');

const shot = (page, name) => page.screenshot({ path: `test-results/screens/${name}.png`, fullPage: true });

test('capture screens', async ({ page, request, browser }) => {
  // Signed-out screens.
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, '03-login');
  await page.goto('/signup');
  await shot(page, '04-sign-up');

  // A rider with some journal entries, like the design's sample content.
  const rider = await createRider(request);
  const headers = { ...CSRF, Cookie: `${SESSION_COOKIE}=${rider.token}` };
  const entries = [
    ['tr-gap', 'pl-commute', 'Mind the Gap', 7],
    ['tr-downtown', 'pl-commute', 'Downtown Local', 3],
    ['tr-rail', 'pl-focus', 'Third Rail', 2],
  ];
  for (const [track, playlist, name, n] of entries) {
    for (let i = 0; i < n; i += 1) {
      await request.post(`${API}/journal/entry`, {
        headers,
        data: { track_id: track, playlist_id: playlist, track_name: name, text: i ? 'Still my favourite on the playlist.' : 'Played this the whole ride home. The bridge part hits right as the train comes out of the tunnel.' },
      });
    }
  }

  const connect = await browser.newPage({ viewport: { width: 1440, height: 1024 } });
  await addSession(connect, rider.token);
  await connect.addInitScript(() => localStorage.setItem('signed_in', '1'));
  await connect.goto('/home');
  await expect(connect.getByRole('heading', { name: /Connect Spotify/ })).toBeVisible();
  await connect.screenshot({ path: 'test-results/screens/05-connect-spotify.png', fullPage: true });
  await connect.close();

  await signIn(page, rider.token);
  const screens = [
    ['/home', '07-home', 'Welcome back'],
    ['/playlists', '08-all-playlists', 'All playlists'],
    ['/playlists/pl-commute', '09-playlist', 'Late Night Commute'],
    ['/profile', '12-profile', 'My profile'],
    ['/settings', '13-settings', 'Settings'],
    ['/share-playlist', '14-share-playlist', 'Share a playlist'],
  ];
  for (const [path, name, heading] of screens) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: new RegExp(heading) }).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await shot(page, name);
  }

  await page.goto('/home');
  await page.getByRole('button', { name: 'Profile menu' }).click();
  await shot(page, '09b-toolbar-profile-menu');
});
