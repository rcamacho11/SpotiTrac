import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Toolbar from './Toolbar/Toolbar';
import Signup, { validateSignup } from './Signup';
import TrackItem from './TrackItem';
import Home from './Home';
import SharePlaylist from './SharePlaylist';
import { LibraryTestProvider } from '../context/LibraryContext';

const PLAYLISTS = [
  { id: 'p1', title: 'Late Night Commute', trackCount: 24, link: 'https://open.spotify.com/playlist/p1' },
  { id: 'p2', title: 'Spring Playlist', trackCount: 31, link: 'https://open.spotify.com/playlist/p2' },
  { id: 'p3', title: 'Express to Focus', trackCount: 18, link: 'https://open.spotify.com/playlist/p3' },
  { id: 'p4', title: 'Saturday Platform', trackCount: 40, link: 'https://open.spotify.com/playlist/p4' },
];

describe('Toolbar', () => {
  const renderToolbar = (onLogout = vi.fn()) => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <Toolbar riderName="trackrider" onLogout={onLogout} />
        <Routes>
          <Route path="/home" element={<p>home page</p>} />
          <Route path="/profile" element={<p>profile page</p>} />
          <Route path="/share-playlist" element={<p>share page</p>} />
        </Routes>
      </MemoryRouter>,
    );
    return onLogout;
  };

  test('menus open one at a time and close on Escape and outside clicks', () => {
    renderToolbar();
    const settings = screen.getByRole('button', { name: 'Settings menu' });
    fireEvent.click(settings);
    expect(settings).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Preferences' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Profile menu' }));
    expect(screen.queryByRole('menuitem', { name: 'Preferences' })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    fireEvent.click(settings);
    fireEvent.mouseDown(screen.getByText('home page'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  test('menu items navigate, and Log out calls onLogout', () => {
    const onLogout = renderToolbar();
    fireEvent.click(screen.getByRole('button', { name: 'Share menu' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Share playlist' }));
    expect(screen.getByText('share page')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Profile menu' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Log out' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  test('shows the rider initial as the avatar', () => {
    renderToolbar();
    expect(screen.getByRole('button', { name: 'Profile menu' })).toHaveTextContent('T');
  });
});

describe('Signup', () => {
  const valid = { username: 'rider', email: 'a@b.co', password: 'metrocard1', confirmPassword: 'metrocard1' };

  test('validateSignup', () => {
    expect(validateSignup(valid)).toBe('');
    expect(validateSignup({ ...valid, username: '  ' })).toMatch(/username/);
    expect(validateSignup({ ...valid, email: 'nope' })).toMatch(/email/);
    expect(validateSignup({ ...valid, password: 'short', confirmPassword: 'short' })).toMatch(/8 characters/);
    expect(validateSignup({ ...valid, confirmPassword: 'different1' })).toMatch(/do not match/);
  });

  test('shows the server error and stays signed out', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ message: 'Email already registered' }) });
    const setAuth = vi.fn();
    render(
      <MemoryRouter>
        <Signup setAuth={setAuth} />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'rider' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.co' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'metrocard1' } });
    fireEvent.change(screen.getByLabelText('Confirm'), { target: { value: 'metrocard1' } });
    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email already registered');
    expect(setAuth).not.toHaveBeenCalled();
    expect(localStorage.getItem('signed_in')).toBeNull();
    delete global.fetch;
  });
});

describe('TrackItem', () => {
  const track = { id: 't1', title: 'Mind the Gap', artist: 'Signal Problems', link: 'https://open.spotify.com/track/t1', durationMs: 178000 };

  test('shows entries oldest first, or the empty line', () => {
    const { rerender } = render(<TrackItem track={track} entries={[]} onPostEntry={vi.fn()} />);
    expect(screen.getByText(/Be the first stop on this line/)).toBeInTheDocument();
    rerender(
      <TrackItem
        track={track}
        entries={[
          { id: 1, text: 'first', timestamp: '2026-11-19T18:02:00Z' },
          { id: 2, text: 'second', timestamp: '2026-11-20T18:02:00Z' },
        ]}
        onPostEntry={vi.fn()}
      />,
    );
    const list = screen.getByRole('list', { name: 'Journal entries for Mind the Gap' });
    expect([...list.querySelectorAll('.entry__text')].map((p) => p.textContent)).toEqual(['first', 'second']);
    expect(screen.getByText('2:58')).toBeInTheDocument();
  });

  test('Write is disabled for blank text, posts trimmed text, then clears', async () => {
    const onPostEntry = vi.fn().mockResolvedValue();
    render(<TrackItem track={track} onPostEntry={onPostEntry} />);
    const write = screen.getByRole('button', { name: /write/i });
    const input = screen.getByLabelText('Journal entry for Mind the Gap');
    expect(write).toBeDisabled();
    fireEvent.change(input, { target: { value: '   ' } });
    expect(write).toBeDisabled();
    fireEvent.change(input, { target: { value: '  Skipped it for months.  ' } });
    fireEvent.click(write);
    await waitFor(() => expect(input).toHaveValue(''));
    expect(onPostEntry).toHaveBeenCalledWith(track, 'Skipped it for months.');
  });

  test('keeps the text and shows the error when saving fails', async () => {
    const onPostEntry = vi.fn().mockRejectedValue(new Error('Log in to keep a journal.'));
    render(<TrackItem track={track} onPostEntry={onPostEntry} />);
    const input = screen.getByLabelText('Journal entry for Mind the Gap');
    fireEvent.change(input, { target: { value: 'hello' } });
    fireEvent.submit(input.closest('form'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Log in to keep a journal.');
    expect(input).toHaveValue('hello');
  });

  test('the player loads only when asked', () => {
    render(<TrackItem track={track} onPostEntry={vi.fn()} />);
    expect(screen.queryByTitle(/Spotify player/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Play Mind the Gap' }));
    expect(screen.getByTitle('Spotify player for Mind the Gap')).toHaveAttribute('src', 'https://open.spotify.com/embed/track/t1');
  });
});

describe('Home', () => {
  test('greets the rider, ranks top songs and shows three playlists with See all', () => {
    render(
      <MemoryRouter>
        <LibraryTestProvider
          value={{
            rider: { name: 'trackrider' },
            playlists: PLAYLISTS,
            summary: {
              totalEntries: 9,
              songsJournaled: 3,
              byPlaylist: { p1: 8 },
              topTracks: [{ track_id: 'x', track_name: 'Mind the Gap', count: 7, playlist_id: 'p1' }],
              recent: [],
            },
            entriesFor: (id) => ({ p1: 8 }[id] || 0),
          }}
        >
          <Home />
        </LibraryTestProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Welcome back, trackrider.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mind the Gap.*7 entries/ })).toHaveAttribute('href', 'https://open.spotify.com/track/x');
    expect(screen.getByRole('link', { name: /See all 4/ })).toHaveAttribute('href', '/playlists');
    expect(screen.getByRole('link', { name: /Late Night Commute.*24 songs · 8 journal entries/ })).toHaveAttribute('href', '/playlists/p1');
    expect(screen.queryByText('Saturday Platform')).not.toBeInTheDocument();
  });
});

describe('SharePlaylist', () => {
  test('selecting a playlist updates the ride pass, and Copy link copies it', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    render(
      <MemoryRouter>
        <LibraryTestProvider value={{ playlists: PLAYLISTS }}>
          <SharePlaylist />
        </LibraryTestProvider>
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('Link')).toHaveValue('https://open.spotify.com/playlist/p1');
    fireEvent.click(screen.getByRole('button', { name: /Spring Playlist/ }));
    expect(screen.getByRole('button', { name: /Spring Playlist/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Link')).toHaveValue('https://open.spotify.com/playlist/p2');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy link/i }));
    });
    expect(writeText).toHaveBeenCalledWith('https://open.spotify.com/playlist/p2');
    expect(screen.getByRole('status')).toHaveTextContent('Link copied');
  });
});
