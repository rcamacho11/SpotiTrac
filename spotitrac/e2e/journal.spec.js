// The signed-in app with a (mocked) Spotify account and the real journal API.
const { test, expect, createRider, signIn } = require('./fixtures');

test.beforeEach(async ({ page, request }) => {
  const rider = await createRider(request);
  await signIn(page, rider.token);
});

test('home: greeting, top songs, three playlists and See all', async ({ page }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading', { name: 'Welcome back, trackrider.' })).toBeVisible();
  await expect(page.getByText('No journal entries yet.')).toBeVisible();

  const playlists = page.locator('.home__playlists .playlist-card');
  await expect(playlists).toHaveCount(3);
  await expect(playlists.first()).toContainText('Late Night Commute');
  await expect(playlists.first()).toContainText('24 songs · 0 journal entries');

  const rider = page.getByRole('complementary', { name: 'Rider card' });
  await expect(rider).toContainText('trackrider');
  await expect(rider.locator('.rider-card__stat').first()).toContainText('4');

  await page.getByRole('link', { name: /See all 4/ }).click();
  await expect(page).toHaveURL(/\/playlists$/);
  await expect(page.getByRole('heading', { name: 'All playlists' })).toBeVisible();
  await expect(page.locator('.playlist-grid .playlist-card')).toHaveCount(4);
});

test('write a journal entry on a song', async ({ page }) => {
  await page.goto('/playlists');
  await page.getByRole('link', { name: /Late Night Commute/ }).click();
  await expect(page).toHaveURL(/\/playlists\/pl-commute$/);
  await expect(page.getByRole('heading', { name: 'Late Night Commute' })).toBeVisible();

  // Three songs; the local file without an id is skipped.
  const songs = page.locator('.track');
  await expect(songs).toHaveCount(3);
  await expect(page.getByText('3 of 24')).toBeVisible();

  const gap = songs.filter({ hasText: 'Mind the Gap' });
  await expect(gap).toContainText('2:58');
  await expect(gap.getByText(/Be the first stop/)).toBeVisible();
  const write = gap.getByRole('button', { name: /write/i });
  await expect(write).toBeDisabled();

  const input = gap.getByLabel('Journal entry for Mind the Gap');
  await input.fill('Skipped it for months. Now it is the one I wait for.');
  await input.press('Enter');

  await expect(page.getByRole('status').filter({ hasText: 'Entry saved to your journal' })).toBeVisible();
  await expect(gap.locator('.entry__text')).toHaveText(['Skipped it for months. Now it is the one I wait for.']);
  await expect(gap.locator('.entry__time')).toHaveText('Just now');
  await expect(input).toHaveValue('');
  await expect(page.getByRole('heading', { level: 1 }).locator('..')).toContainText('1 journal entry');

  // The rider card and home pick it up.
  const stats = page.locator('.rider-card__stat');
  await expect(stats.nth(1)).toContainText('1');
  await expect(stats.nth(2)).toContainText('1');

  // Entries survive a reload, oldest first.
  await gap.getByLabel('Journal entry for Mind the Gap').fill('Second ride.');
  await gap.getByRole('button', { name: /write/i }).click();
  await expect(gap.locator('.entry__text')).toHaveCount(2);
  await page.reload();
  const gapAgain = page.locator('.track').filter({ hasText: 'Mind the Gap' });
  await expect(gapAgain.locator('.entry__text')).toHaveText([
    'Skipped it for months. Now it is the one I wait for.',
    'Second ride.',
  ]);

  await page.getByRole('link', { name: 'SpotiTrac home' }).click();
  const top = page.getByRole('region', { name: 'Most journaled songs' });
  await expect(top.getByRole('link')).toHaveCount(1);
  await expect(top).toContainText('Mind the Gap');
  await expect(top).toContainText('2 entries');
  await expect(page.locator('.rider-card__top')).toContainText('Late Night Commute');
});

test('the player loads only when you press play', async ({ page }) => {
  await page.goto('/playlists/pl-commute');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Play Downtown Local' }).click();
  await expect(page.locator('iframe[title="Spotify player for Downtown Local"]')).toHaveCount(1);
});

test('profile shows recent entries', async ({ page }) => {
  await page.goto('/playlists/pl-focus');
  const rail = page.locator('.track').filter({ hasText: 'Third Rail' });
  await rail.getByLabel('Journal entry for Third Rail').fill('Two stops of pure focus.');
  await rail.getByRole('button', { name: /write/i }).click();
  await expect(rail.locator('.entry__text')).toHaveCount(1);

  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('menuitem', { name: 'Profile' }).click();
  await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible();
  const recent = page.locator('.recent');
  await expect(recent).toHaveCount(1);
  await expect(recent).toContainText('Third Rail');
  await expect(recent).toContainText('in Express to Focus');
  await expect(recent).toContainText('Two stops of pure focus.');
  await expect(page.locator('.profile-ticket__stat').filter({ hasText: 'Day streak' })).toContainText('1');
  await expect(page.getByText('Spotify connected')).toBeVisible();
});

test('share: pick a playlist and copy its link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/home');
  await page.getByRole('button', { name: 'Share menu' }).click();
  await page.getByRole('menuitem', { name: 'Share playlist' }).click();
  await expect(page.getByRole('heading', { name: 'Share a playlist' })).toBeVisible();

  await page.getByRole('button', { name: /Spring Playlist/ }).click();
  const pass = page.getByRole('complementary', { name: 'Ride pass' });
  await expect(pass.getByRole('heading', { name: 'Spring Playlist' })).toBeVisible();
  await expect(pass.getByLabel('Link')).toHaveValue('https://open.spotify.com/playlist/pl-spring');
  await pass.getByRole('button', { name: /copy link/i }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://open.spotify.com/playlist/pl-spring');
});

test('settings: toggles persist and Spotify can be disconnected', async ({ page }) => {
  await page.goto('/home');
  await page.getByRole('button', { name: 'Settings menu' }).click();
  await page.getByRole('menuitem', { name: 'Settings' }).click();

  const recap = page.getByRole('switch', { name: 'Weekly recap email' });
  await expect(recap).toHaveAttribute('aria-checked', 'false');
  await recap.click();
  await expect(recap).toHaveAttribute('aria-checked', 'true');
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Weekly recap email' })).toHaveAttribute('aria-checked', 'true');

  await expect(page.getByText('Connected as trackrider')).toBeVisible();
  await page.getByRole('button', { name: /disconnect/i }).click();
  await expect(page.getByText('Not connected')).toBeVisible();
  await page.getByRole('link', { name: 'SpotiTrac home' }).click();
  await expect(page.getByRole('heading', { name: /Connect Spotify to SpotiTrac/ })).toBeVisible();
});

test('toolbar menus close on Escape and outside clicks', async ({ page }) => {
  await page.goto('/home');
  await page.getByRole('button', { name: 'Settings menu' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('heading', { name: /Welcome back/ }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
});
