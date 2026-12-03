// Share a playlist (Figma: Share playlist): pick one, get a ride pass with its link.
import React, { useState } from 'react';
import { Page } from './Layout';
import PlaylistCard from './PlaylistCard';
import Toast, { useToast } from './ui/Toast';
import Icon from './ui/Icon';
import { Cover } from './ui/Bullet';
import { useLibrary } from '../context/LibraryContext';
import { pluralize } from '../lib/format';
import './SharePlaylist.css';

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Older browsers and non-secure origins: copy through a hidden textarea.
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  if (!ok) throw new Error('Copy failed');
}

const SharePlaylist = () => {
  const { playlists, entriesFor, rider, summary } = useLibrary();
  const [selectedId, setSelectedId] = useState(null);
  const [toast, showToast] = useToast();
  const selected = playlists.find((p) => p.id === selectedId) || playlists[0];
  const quote = selected && summary.recent.find((e) => e.playlist_id === selected.id);

  const copy = async () => {
    try {
      await copyText(selected.link);
      showToast('Link copied');
    } catch {
      showToast('Could not copy. Select the link and copy it.');
    }
  };

  return (
    <Page className="share">
      <div className="share__pick">
        <header className="page-title">
          <h1 className="t-display-xl">Share a playlist</h1>
          <p className="t-body-l">Pick a playlist. Friends get its songs and the entries you choose to share.</p>
        </header>
        {playlists.length === 0 ? (
          <p className="empty">No playlists to share yet.</p>
        ) : (
          <div className="playlist-list" role="group" aria-label="Playlists">
            {playlists.map((p) => (
              <PlaylistCard
                key={p.id}
                playlist={p}
                entries={entriesFor(p.id)}
                isSelected={selected?.id === p.id}
                onSelect={() => setSelectedId(p.id)}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <aside className="ride-pass" aria-label="Ride pass">
          <div className="ride-pass__body">
            <div className="ride-pass__top">
              <span className="t-overline ride-pass__overline">Ride pass</span>
              <span className="t-micro">by {rider.name}</span>
            </div>
            <Cover name={selected.title} id={selected.id} size={120} className="ride-pass__cover" />
            <h2 className="t-display-l ride-pass__title">{selected.title}</h2>
            <p className="ride-pass__meta">
              {pluralize(selected.trackCount, 'song')} · {pluralize(entriesFor(selected.id), 'journal entry', 'journal entries')}
            </p>
            {quote && <blockquote className="ride-pass__quote">“{quote.text}”</blockquote>}
          </div>
          <div className="ride-pass__stub">
            <label htmlFor="share-link" className="t-overline">Link</label>
            <input id="share-link" className="input" readOnly value={selected.link} onFocus={(e) => e.target.select()} />
            <button type="button" className="btn btn--primary btn--block" onClick={copy} disabled={!selected.link}>
              Copy link <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </aside>
      )}
      <Toast message={toast} />
    </Page>
  );
};

export default SharePlaylist;
