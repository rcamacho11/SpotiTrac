// A song on a playlist (Figma: Card/Song): the player row, its journal entries as stops on a line,
// and the Write box.
import React, { useState } from 'react';
import { Cover } from './ui/Bullet';
import Icon from './ui/Icon';
import JournalEntry from './JournalEntry';
import { formatDuration, lineFor, spotifyTrackId } from '../lib/format';
import './TrackItem.css';

const TrackItem = ({ track, entries = [], onPostEntry }) => {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const embedId = spotifyTrackId(track);
  const inputId = `entry-${track.id}`;

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    setError('');
    try {
      await onPostEntry(track, trimmed);
      setText('');
    } catch (err) {
      setError(err.message || 'Could not save this entry. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="track" style={{ '--line': `var(--${lineFor(track.id)})` }}>
      <div className="track__player">
        <Cover name={track.title} id={track.id} size={44} />
        <div className="track__info">
          <span className="track__title">{track.title}</span>
          <span className="track__artist">{track.artist}</span>
        </div>
        {track.durationMs ? <span className="track__time">{formatDuration(track.durationMs)}</span> : null}
        {embedId && (
          <button
            type="button"
            className="track__play"
            aria-label={playing ? `Close player for ${track.title}` : `Play ${track.title}`}
            aria-expanded={playing}
            onClick={() => setPlaying((p) => !p)}
          >
            <Icon name={playing ? 'close' : 'play'} size={16} />
          </button>
        )}
        {track.link && (
          <a className="track__spotify" href={track.link} target="_blank" rel="noreferrer" aria-label={`Open ${track.title} in Spotify`}>
            <Icon name="spotify" size={22} />
          </a>
        )}
      </div>

      {playing && embedId && (
        <iframe
          className="track__embed"
          src={`https://open.spotify.com/embed/track/${embedId}`}
          height="80"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title={`Spotify player for ${track.title}`}
        />
      )}

      {entries.length > 0 ? (
        <ol className="track__entries" aria-label={`Journal entries for ${track.title}`}>
          {entries.map((entry) => (
            <JournalEntry key={entry.id} entry={entry} />
          ))}
        </ol>
      ) : (
        <p className="track__empty">No entries yet. Be the first stop on this line.</p>
      )}

      <form className="track__write" onSubmit={submit}>
        <label htmlFor={inputId} className="visually-hidden">
          Journal entry for {track.title}
        </label>
        <div className="track__input">
          <Icon name="journal" size={16} />
          <input
            id={inputId}
            type="text"
            className="input"
            placeholder="Write what this song means on this ride..."
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            disabled={saving}
            aria-invalid={error ? 'true' : undefined}
          />
        </div>
        <button type="submit" className="btn btn--dark" disabled={saving || !text.trim()}>
          {saving ? 'Saving' : 'Write'} <Icon name="arrow-right" size={16} />
        </button>
      </form>
      {error && <p className="form-error track__error" role="alert">{error}</p>}
    </li>
  );
};

export default TrackItem;
