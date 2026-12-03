// The auth screens (Figma: Login, Sign up): the station wall, a headline with the three stops of
// getting started, and the form on a paper ticket.
import React from 'react';
import LogoInk from './import/LogoInk.svg';
import { MagStripe } from './Sidebar/Sidebar';
import './Auth.css';

const STOPS = ['Get your ticket', 'Connect Spotify', 'Start your journal'];

export default function AuthLayout({ headline, intro, title, children, stub }) {
  return (
    <div className="station-wall auth">
      <div className="station-wall__band" />
      <div className="station-wall__content auth__inner">
        <section className="auth__hero">
          <p className="t-overline auth__overline">SpotiTrac</p>
          <h1 className="t-display-xl auth__headline">{headline}</h1>
          <p className="auth__intro">{intro}</p>
          <ol className="auth__stops" aria-label="Getting started">
            {STOPS.map((stop, i) => (
              <li key={stop} className={i === 0 ? 'is-current' : ''} aria-current={i === 0 ? 'step' : undefined}>
                {stop}
              </li>
            ))}
          </ol>
        </section>

        <div className="ticket">
          <div className="ticket__body">
            <img src={LogoInk} alt="SpotiTrac" className="ticket__logo" />
            <h2 className="t-h2 ticket__title">{title}</h2>
            {children}
          </div>
          <div className="ticket__stub">
            {stub}
            <MagStripe />
          </div>
        </div>
      </div>
    </div>
  );
}
