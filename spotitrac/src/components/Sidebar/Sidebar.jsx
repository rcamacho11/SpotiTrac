// The rider card (Figma: Sidebar): who you are, your numbers and your top playlist,
// drawn as a MetroCard.
import React from 'react';
import { Link } from 'react-router-dom';
import LogoInk from '../import/LogoInk.svg';
import { Avatar, Bullet, Cover } from '../ui/Bullet';
import Icon from '../ui/Icon';
import { pluralize } from '../../lib/format';
import './Sidebar.css';

export function MagStripe() {
  return (
    <div className="mag-stripe" aria-hidden="true">
      <div className="mag-stripe__bar" />
      <div className="mag-stripe__chevrons">{'<<<<<<<<'}</div>
    </div>
  );
}

const RiderCard = ({ rider, stats, topPlaylist }) => (
  <aside className="rider-card" aria-label="Rider card">
    <div className="rider-card__head">
      <Link to="/profile" className="rider-card__logo" aria-label="Your profile">
        <img src={LogoInk} alt="" />
        <Icon name="arrow-right" size={16} />
      </Link>
      <div className="rider-card__stripes" />
      <Avatar name={rider.name} image={rider.image} size={64} className="rider-card__avatar" />
    </div>

    <div className="rider-card__body">
      <div>
        <h2 className="t-h3 rider-card__name">{rider.name}</h2>
        {rider.since && <p className="t-micro">Riding since {rider.since}</p>}
      </div>

      <dl className="rider-card__stats">
        <Stat letter="L" line="line-blue" label="Playlists" value={stats.playlists} />
        <Stat letter="T" line="line-purple" label="Journal entries" value={stats.entries} />
        <Stat letter="S" line="line-orange" label="Songs journaled" value={stats.songs} />
      </dl>

      <div className="rider-card__top">
        <p className="t-overline">Top playlist</p>
        {topPlaylist ? (
          <Link to={`/playlists/${topPlaylist.id}`} className="rider-card__top-row">
            <Cover name={topPlaylist.title} id={topPlaylist.id} size={34} />
            <span>
              <span className="rider-card__top-name">{topPlaylist.title}</span>
              <span className="t-micro">{pluralize(topPlaylist.entries, 'journal entry', 'journal entries')}</span>
            </span>
          </Link>
        ) : (
          <p className="t-micro">Write your first entry to get a top playlist.</p>
        )}
      </div>

      <MagStripe />
    </div>
  </aside>
);

function Stat({ letter, line, label, value }) {
  return (
    <div className="rider-card__stat">
      <dt>
        <Bullet letter={letter} line={line} size={22} />
        <span>{label}</span>
      </dt>
      <dd>{value}</dd>
    </div>
  );
}

export default RiderCard;
