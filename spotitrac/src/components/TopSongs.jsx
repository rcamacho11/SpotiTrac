// "Top 3 · Most journaled songs" (Figma: Card/Top songs): an ink panel with ranked rows.
import React from 'react';
import { Cover } from './ui/Bullet';
import Icon from './ui/Icon';
import { pluralize } from '../lib/format';
import './TopSongs.css';

const TopSongs = ({ songs }) => (
  <section className="top-songs" aria-labelledby="top-songs-title">
    <header className="top-songs__head">
      <span className="top-songs__chip t-sign">TOP 3</span>
      <h2 id="top-songs-title" className="t-h2">Most journaled songs</h2>
      <span className="top-songs__when">All time</span>
    </header>
    {songs.length === 0 ? (
      <p className="top-songs__empty">No journal entries yet. Open a playlist and write about a song.</p>
    ) : (
      <ol className="top-songs__list">
        {songs.slice(0, 3).map((song, idx) => (
          <li key={song.trackId}>
            <a
              className="top-songs__row"
              href={`https://open.spotify.com/track/${song.trackId}`}
              target="_blank"
              rel="noreferrer"
            >
              <span className="top-songs__rank">{idx + 1}</span>
              <Cover name={song.title} id={song.trackId} size={36} />
              <span className="top-songs__text">
                <span className="top-songs__title">{song.title}</span>
                {song.subtitle && <span className="top-songs__sub">{song.subtitle}</span>}
              </span>
              <span className="top-songs__count">
                <Icon name="journal" size={12} />
                {pluralize(song.entryCount, 'entry', 'entries')}
              </span>
            </a>
          </li>
        ))}
      </ol>
    )}
  </section>
);

export default TopSongs;
