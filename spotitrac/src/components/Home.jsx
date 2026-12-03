// Home (Figma: Home): greeting, the top 3 journaled songs and the first few playlists.
import React from 'react';
import { Link } from 'react-router-dom';
import { SidebarPage } from './Layout';
import TopSongs from './TopSongs';
import PlaylistCard from './PlaylistCard';
import Icon from './ui/Icon';
import { useLibrary } from '../context/LibraryContext';
import { greeting } from '../lib/format';
import './Home.css';

const HOME_PLAYLISTS = 3;

const Home = () => {
  const { rider, playlists, summary, entriesFor, playlistById } = useLibrary();

  const topSongs = summary.topTracks.map((t) => ({
    trackId: t.track_id,
    title: t.track_name || 'Unknown song',
    subtitle: playlistById[t.playlist_id]?.title || '',
    entryCount: t.count,
  }));

  return (
    <SidebarPage>
      <header className="home__greeting">
        <p className="t-overline home__overline">{greeting()}</p>
        <h1 className="t-h1">Welcome back, {rider.name}.</h1>
      </header>

      <TopSongs songs={topSongs} />

      <section className="home__playlists" aria-labelledby="your-playlists">
        <div className="section-head">
          <h2 id="your-playlists" className="t-h2">Your playlists</h2>
          {playlists.length > HOME_PLAYLISTS && (
            <Link to="/playlists" className="home__see-all">
              See all {playlists.length} <Icon name="arrow-right" size={16} />
            </Link>
          )}
        </div>
        {playlists.length === 0 ? (
          <p className="empty">No playlists on your Spotify account yet. Make one in Spotify and it shows up here.</p>
        ) : (
          <div className="playlist-list">
            {playlists.slice(0, HOME_PLAYLISTS).map((p) => (
              <PlaylistCard key={p.id} playlist={p} entries={entriesFor(p.id)} to={`/playlists/${p.id}`} />
            ))}
          </div>
        )}
      </section>
    </SidebarPage>
  );
};

export default Home;
