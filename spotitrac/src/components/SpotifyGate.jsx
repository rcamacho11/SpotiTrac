// Screens that need Spotify data render through this: a spinner while it loads, the Connect
// Spotify screen without a Spotify session, and a retry if Spotify fails.
import React from 'react';
import ConnectSpotify from './ConnectSpotify';
import { ErrorState, Loading, Page } from './Layout';
import { useLibrary } from '../context/LibraryContext';

export default function SpotifyGate({ children }) {
  const { spotify, error, reload } = useLibrary();
  if (spotify === 'loading') {
    return (
      <Page>
        <Loading label="Loading your playlists…" />
      </Page>
    );
  }
  if (spotify === 'disconnected') return <ConnectSpotify error={error} />;
  if (spotify === 'error') {
    return (
      <Page>
        <ErrorState message={error || 'Could not reach Spotify.'} onRetry={reload} />
      </Page>
    );
  }
  return children;
}
