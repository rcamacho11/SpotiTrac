// Settings (Figma: Settings): journal preferences, the Spotify link, and log out.
import React, { useState } from 'react';
import { Page } from './Layout';
import Icon from './ui/Icon';
import MetroCard from './import/CardPage.svg';
import { useLibrary } from '../context/LibraryContext';
import { clearSpotifyTokens, redirectToAuthCodeFlow } from '../services/spotifyAuth';
import { loadPrefs, savePrefs } from '../lib/preferences';
import './Settings.css';

const TOGGLES = [
  ['showJournal', 'Show my journal on my profile', 'Friends can read entries on your public profile.'],
  ['weeklyRecap', 'Weekly recap email', 'Your most journaled songs, every Sunday.'],
  ['autoplay', 'Autoplay song previews', 'Start the preview when you open a song.'],
  ['nightLine', 'Night line', 'A darker look for late rides.'],
];

const Settings = ({ onLogout }) => {
  const { spotify, rider, disconnect } = useLibrary();
  const [prefs, setPrefs] = useState(loadPrefs);

  const toggle = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    savePrefs(next);
  };

  const disconnectSpotify = () => {
    clearSpotifyTokens();
    disconnect();
  };

  return (
    <Page className="settings">
      <div className="settings__main">
        <header className="page-title">
          <h1 className="t-display-xl">Settings</h1>
          <p className="t-body-l">How your journal looks, what it shares, and your Spotify link.</p>
        </header>

        <section className="settings__group" id="journal" aria-labelledby="journal-title">
          <h2 id="journal-title" className="t-h3">Journal</h2>
          <ul className="settings__card">
            {TOGGLES.map(([key, label, help]) => (
              <li key={key} className="settings__row">
                <div>
                  <p id={`${key}-label`} className="settings__label">{label}</p>
                  <p className="t-micro">{help}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs[key]}
                  aria-labelledby={`${key}-label`}
                  className="switch"
                  onClick={() => toggle(key)}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="settings__group" aria-labelledby="spotify-title">
          <h2 id="spotify-title" className="t-h3">Spotify</h2>
          <div className="settings__card settings__row">
            <span className="settings__spotify"><Icon name="spotify" size={28} /></span>
            <div className="settings__grow">
              <p className="settings__label">Spotify</p>
              <p className="t-micro">{spotify === 'ready' ? `Connected as ${rider.name}` : 'Not connected'}</p>
            </div>
            {spotify === 'ready' ? (
              <button type="button" className="btn btn--outline" onClick={disconnectSpotify}>
                Disconnect <Icon name="arrow-right" size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn--spotify" onClick={redirectToAuthCodeFlow}>
                Connect Spotify
              </button>
            )}
          </div>
        </section>

        <button type="button" className="btn btn--dark settings__logout" onClick={onLogout}>
          Log out <Icon name="arrow-right" size={16} />
        </button>
      </div>
      <img src={MetroCard} alt="" className="settings__card-art" aria-hidden="true" />
    </Page>
  );
};

export default Settings;
