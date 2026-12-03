import { ApiError, apiFetch, hasSession, login, logoutSession, register } from './api';

const respond = (status, body) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });

afterEach(() => {
  delete global.fetch;
});

test('apiFetch sends the session cookie, the CSRF header and JSON', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = respond(200, { ok: 1 });
  await apiFetch('/journal/entry', { method: 'POST', body: { text: 'hi' } });
  const [url, init] = global.fetch.mock.calls[0];
  expect(url).toBe('http://localhost:5000/journal/entry');
  expect(init.credentials).toBe('include');
  expect(init.headers['X-Requested-With']).toBe('SpotiTrac');
  expect(init.headers.Authorization).toBeUndefined();
  expect(init.headers['Content-Type']).toBe('application/json');
  expect(init.body).toBe('{"text":"hi"}');
});

test('apiFetch refuses to call an authed route without a session', async () => {
  global.fetch = respond(200, {});
  await expect(apiFetch('/auth/user')).rejects.toMatchObject({ status: 401 });
  expect(global.fetch).not.toHaveBeenCalled();
});

test('apiFetch turns the server message into an ApiError', async () => {
  global.fetch = respond(400, { message: 'Email already registered' });
  const err = await apiFetch('/auth/register', { method: 'POST', body: {}, auth: false }).catch((e) => e);
  expect(err).toBeInstanceOf(ApiError);
  expect(err.message).toBe('Email already registered');
  expect(err.status).toBe(400);
});

test('apiFetch explains a network failure', async () => {
  global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(apiFetch('/health', { auth: false })).rejects.toThrow(/reach the SpotiTrac server/);
});

test('apiFetch copes with a non-JSON error body', async () => {
  global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => { throw new SyntaxError(); } });
  await expect(apiFetch('/health', { auth: false })).rejects.toThrow('Request failed (502)');
});

test('login and register mark the browser signed in without storing a token', async () => {
  global.fetch = respond(200, { user: { id: 1 } });
  await login('a@b.co', 'password1');
  expect(hasSession()).toBe(true);
  expect(localStorage.getItem('token')).toBeNull();

  localStorage.clear();
  global.fetch = respond(201, { user: { id: 2 } });
  await register('rider', 'a@b.co', 'password1');
  expect(hasSession()).toBe(true);
});

test('a 401 from an authed route signs the browser out', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = respond(401, { message: 'Your session expired.' });
  await expect(apiFetch('/auth/user')).rejects.toMatchObject({ status: 401 });
  expect(hasSession()).toBe(false);
});

test('logoutSession clears the flag and asks the server to drop the cookie', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = respond(200, {});
  await logoutSession();
  expect(hasSession()).toBe(false);
  const [url, init] = global.fetch.mock.calls[0];
  expect(url).toBe('http://localhost:5000/auth/logout');
  expect(init.method).toBe('POST');
  expect(init.credentials).toBe('include');
});

test('register does not store a fake token when the server fails', async () => {
  global.fetch = respond(400, { message: 'Username already taken' });
  await expect(register('rider', 'a@b.co', 'password1')).rejects.toThrow('Username already taken');
  expect(hasSession()).toBe(false);
});
