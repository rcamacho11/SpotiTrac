// Page frames for signed-in screens: a 1200 container, with or without the rider card.
import React from 'react';
import { Link } from 'react-router-dom';
import RiderCard from './Sidebar/Sidebar';
import Icon from './ui/Icon';
import { useLibrary } from '../context/LibraryContext';
import './Layout.css';

export function Page({ children, className = '' }) {
  return <main className={`page ${className}`}>{children}</main>;
}

export function SidebarPage({ children }) {
  const { rider, playlists, summary, topPlaylist } = useLibrary();
  return (
    <Page className="page--sidebar">
      <RiderCard
        rider={rider}
        stats={{ playlists: playlists.length, entries: summary.totalEntries, songs: summary.songsJournaled }}
        topPlaylist={topPlaylist}
      />
      <div className="page__main">{children}</div>
    </Page>
  );
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="back-link">
      <Icon name="arrow-left" size={16} />
      {children}
    </Link>
  );
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="state" role="status">
      <div className="spinner" />
      <p className="t-caption">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--dark" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
