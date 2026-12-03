// Sign up, log in, log out, the dev account and route guards, against the real API.
const { test, expect, createRider, uniqueRider, SESSION_COOKIE } = require('./fixtures');

test('signed-out visitors land on the login ticket', async ({ page }) => {
  await page.goto('/home');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Welcome back,\s*rider\./ })).toBeVisible();
  await expect(page.getByRole('banner')).toHaveCount(0);
});

test('sign up, then Spotify is the next stop', async ({ page }) => {
  const rider = uniqueRider();
  await page.goto('/login');
  await page.getByRole('link', { name: 'Get a ticket' }).click();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await page.getByLabel('Username').fill(rider.username);
  await page.getByLabel('Email').fill(rider.email);
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByLabel('Confirm').fill('short');
  await page.getByRole('button', { name: /sign up/i }).click();
  await expect(page.getByRole('alert')).toContainText('8 characters');

  await page.getByLabel('Password', { exact: true }).fill(rider.password);
  await page.getByLabel('Confirm').fill(rider.password);
  await page.getByRole('button', { name: /sign up/i }).click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading', { name: /Connect Spotify to SpotiTrac/ })).toBeVisible();
  // The session is an HttpOnly cookie: page scripts cannot read it.
  const cookie = (await page.context().cookies()).find((c) => c.name === SESSION_COOKIE);
  expect(cookie?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain(SESSION_COOKIE);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/ey[A-Za-z0-9_-]{10,}\./);
});

test('duplicate email shows the server message', async ({ page, request }) => {
  const rider = await createRider(request);
  await page.goto('/signup');
  await page.getByLabel('Username').fill(`${rider.username}x`);
  await page.getByLabel('Email').fill(rider.email.toUpperCase());
  await page.getByLabel('Password', { exact: true }).fill(rider.password);
  await page.getByLabel('Confirm').fill(rider.password);
  await page.getByRole('button', { name: /sign up/i }).click();
  await expect(page.getByRole('alert')).toHaveText('Email already registered');
});

test('log in, log out', async ({ page, request }) => {
  const rider = await createRider(request);
  await page.goto('/login');
  await page.getByLabel('Email').fill(rider.email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');

  await page.getByLabel('Password').fill(rider.password);
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page).toHaveURL(/\/home$/);

  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('signed_in');
  expect((await page.context().cookies()).map((c) => c.name)).not.toContain(SESSION_COOKIE);

  // Back button does not get you back in.
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login$/);
});

test('dev login uses the seeded test account', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: /Dev login/ }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
});

test('an expired or forged session is logged out', async ({ page }) => {
  await page.context().addCookies([{ name: SESSION_COOKIE, value: 'forged.token.value', url: 'http://localhost:5055' }]);
  await page.addInitScript(() => localStorage.setItem('signed_in', '1'));
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login$/);
});
