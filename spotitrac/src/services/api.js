// Talks to the Flask backend (auth_app.py).
//
// The session lives in an HttpOnly cookie that the server sets on login: page scripts cannot read
// it, so a script injected into the page cannot steal it. The browser sends it on every request
// (credentials: 'include'). All this file keeps is a "signed in" flag, which is not a secret: it
// only decides which screens to show, and the server checks the cookie on every request.

// Default: the API on port 5000 of the host serving this page. The cookie is SameSite=Lax, so the
// page and the API must be on the same site: 127.0.0.1 and localhost count as different sites.
export const API_URL = import.meta.env.REACT_APP_API_URL
  || `${window.location.protocol}//${window.location.hostname}:5000`;

export const SESSION_KEY = 'signed_in';
const LEGACY_TOKEN_KEY = 'token'; // where older versions kept the token itself

// Sent with every request; the server refuses writes without it (cross-site request forgery).
const CSRF_HEADERS = { 'X-Requested-With': 'SpotiTrac' };

// Tokens stored by older versions are readable by any script on the page: drop them.
localStorage.removeItem(LEGACY_TOKEN_KEY);

export function hasSession() {
  return localStorage.getItem(SESSION_KEY) === '1';
}

export function markSignedIn() {
  localStorage.setItem(SESSION_KEY, '1');
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// fetch() against the backend: JSON in and out, the session cookie sent along, and the server's
// { message } turned into an ApiError. With `auth`, a 401 also clears the signed-in flag.
export async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json', ...CSRF_HEADERS };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && !hasSession()) throw new ApiError('Log in to keep a journal.', 401);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Can’t reach the SpotiTrac server. Is it running?', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (auth && response.status === 401) clearSession();
    throw new ApiError(data.message || `Request failed (${response.status})`, response.status);
  }
  return data;
}

export async function login(email, password) {
  const data = await apiFetch('/auth/login', { method: 'POST', body: { email, password }, auth: false });
  markSignedIn();
  return data;
}

export async function register(username, email, password) {
  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: { username, email, password },
    auth: false,
  });
  markSignedIn();
  return data;
}

export function fetchCurrentUser() {
  return apiFetch('/auth/user');
}

// Ends the session: the server clears the cookie. The flag goes even if the server is unreachable.
export async function logoutSession() {
  clearSession();
  try {
    await fetch(`${API_URL}/auth/logout`, { method: 'POST', headers: CSRF_HEADERS, credentials: 'include' });
  } catch {
    // Offline: the cookie expires on its own.
  }
}
