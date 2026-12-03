// Subway line bullets and the station-sign covers built from them (design/figma/lib.js bullet, cover).
import React from 'react';
import { bulletLetter, isLightFill, lineFor } from '../../lib/format';

export function Bullet({ letter, line, size = 24, className = '', image }) {
  const style = { '--d': `${size}px`, '--line': `var(--${line})` };
  return (
    <span
      className={`bullet ${isLightFill(line) ? 'bullet--light' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      {image ? <img src={image} alt="" /> : letter}
    </span>
  );
}

// An ink square with the line bullet and a line-colour stripe, like a station sign.
// Used for playlist and song covers, so every list reads like a subway map.
export function Cover({ name, id, size = 44, className = '' }) {
  const line = lineFor(id ?? name);
  return (
    <span className={`cover ${className}`} style={{ '--s': `${size}px`, '--line': `var(--${line})` }} aria-hidden="true">
      <span className="cover__rule" />
      <Bullet letter={bulletLetter(name)} line={line} size={Math.round(size * 0.46)} className="cover__bullet" />
      <span className="cover__stripe" />
    </span>
  );
}

// The rider's avatar: their Spotify photo, or their initial on a purple bullet.
export function Avatar({ name, image, size = 32, className = '' }) {
  return <Bullet letter={bulletLetter(name)} line="line-purple" size={size} image={image} className={`avatar ${className}`} />;
}
