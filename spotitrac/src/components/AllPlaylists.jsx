// All playlists (Figma: All playlists): every playlist in a two-column grid.
import React from 'react';
import { BackLink, SidebarPage } from './Layout';
import PlaylistCard from './PlaylistCard';
import { useLibrary } from '../context/LibraryContext';
import { pluralize } from '../lib/format';
import './Home.css';

const AllPlaylists = () => {
  const { playlists, summary, entriesFor } = useLibrary();
  return (
    <SidebarPage>
      <BackLink to="/home">Home</BackLink>
      <header className="page-title">
        <h1 className="t-display-xl">All playlists</h1>
        <p className="t-body-l">
          {pluralize(playlists.length, 'playlist')} · {pluralize(summary.totalEntries, 'journal entry', 'journal entries')}
        </p>
      </header>
      {playlists.length === 0 ? (
        <p className="empty">No playlists on your Spotify account yet.</p>
      ) : (
        <div className="playlist-grid">
          {playlists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} entries={entriesFor(p.id)} to={`/playlists/${p.id}`} />
          ))}
        </div>
      )}
    </SidebarPage>
  );
};

export default AllPlaylists;
