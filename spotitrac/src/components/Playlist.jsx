// A playlist (Figma: Playlist): the station-sign header, then each song with its journal.
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BackLink, ErrorState, Loading, SidebarPage } from './Layout';
import TrackItem from './TrackItem';
import Toast, { useToast } from './ui/Toast';
import { Cover } from './ui/Bullet';
import { useLibrary } from '../context/LibraryContext';
import { fetchPlaylist, fetchPlaylistTracks, toPlaylist, toTracks } from '../services/spotifyAuth';
import { addJournalEntry, getJournalEntriesForTracks } from '../services/journalService';
import { hasSession } from '../services/api';
import { lineFor, pluralize } from '../lib/format';
import './Playlist.css';

const Playlist = () => {
  const { playlistId } = useParams();
  const { playlistById, reloadSummary } = useLibrary();
  const known = playlistById[playlistId];
  const [playlist, setPlaylist] = useState(known || null);
  const [tracks, setTracks] = useState(null);
  const [entries, setEntries] = useState({});
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [toast, showToast] = useToast();

  useEffect(() => {
    let stale = false;
    setTracks(null);
    setError(null);
    (async () => {
      try {
        const [meta, page] = await Promise.all([
          known ? Promise.resolve(null) : fetchPlaylist(playlistId),
          fetchPlaylistTracks(playlistId),
        ]);
        if (stale) return;
        if (meta) setPlaylist(toPlaylist(meta));
        const list = toTracks(page?.items);
        setTracks(list);
        if (hasSession() && list.length) {
          // One request for every song's entries, instead of one per song.
          const grouped = await getJournalEntriesForTracks(list.map((t) => t.id)).catch(() => ({}));
          if (!stale) setEntries(grouped);
        }
      } catch (err) {
        if (!stale) setError(err.message || 'Could not load this playlist.');
      }
    })();
    return () => {
      stale = true;
    };
    // `known` is only a shortcut for the header; a change to it should not refetch songs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistId, attempt]);

  useEffect(() => {
    if (known) setPlaylist(known);
  }, [known]);

  const postEntry = async (track, text) => {
    const saved = await addJournalEntry({
      text,
      track_id: track.id,
      playlist_id: playlistId,
      track_name: track.title,
      track_image: track.image,
    });
    setEntries((prev) => ({ ...prev, [track.id]: [...(prev[track.id] || []), saved] }));
    showToast('Entry saved to your journal');
    reloadSummary();
  };

  // Count what was written on this playlist, like the playlist cards do. A song's entries from
  // other playlists still show under the song.
  const entryCount = Object.values(entries)
    .flat()
    .filter((e) => e.playlist_id === playlistId).length;
  const line = lineFor(playlistId);

  return (
    <SidebarPage>
      <BackLink to="/playlists">Your playlists</BackLink>

      <header className="playlist-hero" style={{ '--line': `var(--${line})` }}>
        <div className="playlist-hero__sign" aria-hidden="true">
          <Cover name={playlist?.title || '?'} id={playlistId} size={96} />
        </div>
        <div className="playlist-hero__text">
          <p className="t-overline playlist-hero__overline">Playlist</p>
          <h1 className="t-display-l playlist-hero__title">{playlist?.title || 'Playlist'}</h1>
          <p className="playlist-hero__meta">
            {pluralize(playlist?.trackCount ?? tracks?.length ?? 0, 'song')} ·{' '}
            {pluralize(entryCount, 'journal entry', 'journal entries')}
          </p>
        </div>
        {playlist?.link && (
          <a className="btn btn--spotify playlist-hero__open" href={playlist.link} target="_blank" rel="noreferrer">
            Open in Spotify
          </a>
        )}
      </header>

      {error ? (
        <ErrorState message={error} onRetry={() => setAttempt((a) => a + 1)} />
      ) : tracks === null ? (
        <Loading label="Loading songs…" />
      ) : (
        <section aria-labelledby="songs-title" className="playlist-songs">
          <h2 id="songs-title" className="t-h2">
            Songs{' '}
            <span className="playlist-songs__count">
              {tracks.length} of {playlist?.trackCount ?? tracks.length}
            </span>
          </h2>
          {tracks.length === 0 ? (
            <p className="empty">This playlist has no songs yet.</p>
          ) : (
            <ol className="track-list">
              {tracks.map((track) => (
                <TrackItem key={track.id} track={track} entries={entries[track.id]} onPostEntry={postEntry} />
              ))}
            </ol>
          )}
        </section>
      )}
      <Toast message={toast} />
    </SidebarPage>
  );
};

export default Playlist;
