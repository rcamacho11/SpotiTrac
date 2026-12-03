// My profile (Figma: Profile): the rider ticket with your numbers, recent entries, top playlist.
import React from 'react';
import { Page } from './Layout';
import PlaylistCard from './PlaylistCard';
import { MagStripe } from './Sidebar/Sidebar';
import { Avatar, Cover } from './ui/Bullet';
import { useLibrary } from '../context/LibraryContext';
import { formatShortDate } from '../lib/format';
import './Profile.css';

const Profile = () => {
  const { rider, spotify, playlists, playlistById, summary, topPlaylist } = useLibrary();
  const stats = [
    [playlists.length, 'Playlists'],
    [summary.totalEntries, 'Entries'],
    [summary.songsJournaled, 'Songs'],
    [summary.streak || 0, 'Day streak'],
  ];

  return (
    <Page className="profile">
      <aside className="profile-ticket" aria-label="Rider ticket">
        <div className="profile-ticket__body">
          <div className="profile-ticket__who">
            <Avatar name={rider.name} image={rider.image} size={64} />
            <div>
              <h2 className="t-h2 profile-ticket__name">{rider.name}</h2>
              <p className="t-micro profile-ticket__status">
                <span className={`profile-ticket__dot ${spotify === 'ready' ? 'is-on' : ''}`} />
                {spotify === 'ready' ? 'Spotify connected' : 'Spotify not connected'}
              </p>
            </div>
          </div>
          <dl className="profile-ticket__stats">
            {stats.map(([value, label]) => (
              <div key={label} className="profile-ticket__stat">
                <dd>{value}</dd>
                <dt className="t-overline">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="profile-ticket__stub">
          {rider.since && (
            <p className="profile-ticket__since t-overline">
              <span>Rider since</span>
              <span>{rider.since}</span>
            </p>
          )}
          <MagStripe />
        </div>
      </aside>

      <div className="profile__main">
        <h1 className="t-display-xl">My profile</h1>

        <section aria-labelledby="recent-title" className="profile__section">
          <h2 id="recent-title" className="t-h2">Recent entries</h2>
          {summary.recent.length === 0 ? (
            <p className="empty">Nothing written yet. Open a playlist and write about a song.</p>
          ) : (
            <ul className="recent-list">
              {summary.recent.map((entry) => (
                <li key={entry.id} className="recent">
                  <Cover name={entry.track_name || '?'} id={entry.track_id} size={36} />
                  <div className="recent__text">
                    <p className="recent__head">
                      <span className="recent__song">{entry.track_name || 'Unknown song'}</span>
                      {playlistById[entry.playlist_id] && (
                        <span className="t-micro">in {playlistById[entry.playlist_id].title}</span>
                      )}
                      <time className="t-micro recent__date" dateTime={entry.timestamp}>
                        {formatShortDate(entry.timestamp)}
                      </time>
                    </p>
                    <p className="recent__body">{entry.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="top-title" className="profile__section">
          <h2 id="top-title" className="t-h2">Top playlist</h2>
          {topPlaylist ? (
            <PlaylistCard playlist={topPlaylist} entries={topPlaylist.entries} to={`/playlists/${topPlaylist.id}`} />
          ) : (
            <p className="empty">Your most journaled playlist shows up here.</p>
          )}
        </section>
      </div>
    </Page>
  );
};

export default Profile;
