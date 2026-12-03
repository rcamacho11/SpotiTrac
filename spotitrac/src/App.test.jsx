import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes, isSignedIn } from './App';

// Renders, then lets the background requests (user, journal summary) settle.
const renderAt = async (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  await act(async () => {});
};

beforeEach(() => {
  // Signed-in screens ask the backend for the user and journal; answer with nothing.
  global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
});
afterEach(() => {
  delete global.fetch;
});

test('isSignedIn: a SpotiTrac or Spotify session', () => {
  expect(isSignedIn()).toBe(false);
  localStorage.setItem('signed_in', '1');
  expect(isSignedIn()).toBe(true);
  localStorage.clear();
  localStorage.setItem('refresh_token', 'r');
  expect(isSignedIn()).toBe(true);
});

test('signed-out visitors are sent to the login ticket', async () => {
  await renderAt('/home');
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  expect(screen.queryByRole('banner')).not.toBeInTheDocument();
});

test('unknown paths go to login when signed out', async () => {
  await renderAt('/nowhere');
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
});

test('signed in without Spotify, Home asks to connect Spotify', async () => {
  localStorage.setItem('signed_in', '1');
  await renderAt('/home');
  expect(screen.getByRole('heading', { name: /Connect Spotify to SpotiTrac/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Settings menu' })).toBeInTheDocument();
});

test('signed in, the login page redirects home', async () => {
  localStorage.setItem('signed_in', '1');
  await renderAt('/login');
  expect(screen.queryByRole('heading', { name: 'Log in' })).not.toBeInTheDocument();
});

test('settings work without Spotify', async () => {
  localStorage.setItem('signed_in', '1');
  await renderAt('/settings');
  expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  expect(screen.getByText('Not connected')).toBeInTheDocument();
  expect(screen.getAllByRole('switch')).toHaveLength(4);
});
