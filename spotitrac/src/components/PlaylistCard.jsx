// A playlist row (Figma: Card/Playlist): cover, name, counts and an arrow button.
// Renders as a link when `to` is given, otherwise as a button (`onSelect`).
import React from 'react';
import { Link } from 'react-router-dom';
import { Cover } from './ui/Bullet';
import Icon from './ui/Icon';
import { pluralize } from '../lib/format';
import './PlaylistCard.css';

const PlaylistCard = ({ playlist, entries = 0, to, onSelect, isSelected = false }) => {
  const content = (
    <>
      <Cover name={playlist.title} id={playlist.id} size={44} />
      <span className="playlist-card__text">
        <span className="playlist-card__title">{playlist.title}</span>
        <span className="playlist-card__meta">
          {pluralize(playlist.trackCount, 'song')} · {pluralize(entries, 'journal entry', 'journal entries')}
        </span>
      </span>
      <span className="icon-btn playlist-card__arrow" aria-hidden="true">
        <Icon name="arrow-right" size={16} />
      </span>
    </>
  );
  const className = `playlist-card ${isSelected ? 'is-selected' : ''}`;

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={className} onClick={onSelect} aria-pressed={isSelected}>
      {content}
    </button>
  );
};

export default PlaylistCard;
