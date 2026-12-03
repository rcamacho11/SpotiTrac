// "Connect Spotify to SpotiTrac" (Figma: Connect Spotify): a station sign, what SpotiTrac will be
// able to do, and a Continue sign that starts Spotify's sign-in.
import React, { useState } from 'react';
import Icon from './ui/Icon';
import { Bullet } from './ui/Bullet';
import { redirectToAuthCodeFlow } from '../services/spotifyAuth';
import './ConnectSpotify.css';

const ConnectSpotify = ({ error }) => {
  const [busy, setBusy] = useState(false);
  const connect = async () => {
    setBusy(true);
    try {
      await redirectToAuthCodeFlow();
    } catch {
      setBusy(false);
    }
  };

  return (
    <div className="station-wall connect">
      <div className="station-wall__band" />
      <div className="station-wall__content connect__inner">
        <div className="sign connect__sign">
          <Icon name="arrow-down-left" size={44} />
          <h1 className="t-sign connect__title">Connect Spotify to SpotiTrac</h1>
          <span className="connect__spotify" aria-hidden="true">
            <Icon name="spotify" size={54} />
          </span>
          <span className="connect__arrow" aria-hidden="true">
            <Icon name="arrow-right" size={26} />
          </span>
        </div>

        <section className="connect__card" aria-labelledby="connect-able">
          <h2 id="connect-able" className="t-h3">SpotiTrac will be able to</h2>
          <ol className="connect__list">
            <li><Bullet letter="1" line="spotify" size={24} /> See your playlists and the songs in them</li>
            <li><Bullet letter="2" line="line-blue" size={24} /> Play songs while you write</li>
            <li><Bullet letter="3" line="line-purple" size={24} /> Keep your journal here. Nothing is posted to Spotify.</li>
          </ol>
          <p className="t-micro">You can disconnect any time in Settings.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
        </section>

        <button type="button" className="sign connect__continue" onClick={connect} disabled={busy}>
          <span className="t-sign">{busy ? 'Opening Spotify…' : 'Continue'}</span>
          <Bullet letter={<Icon name="arrow-right" size={18} />} line="line-orange" size={34} />
          <Bullet letter={<Icon name="arrow-right" size={18} />} line="express-blue" size={34} />
        </button>
      </div>
    </div>
  );
};

export default ConnectSpotify;
