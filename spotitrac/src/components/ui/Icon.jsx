// The SpotiTrac icon set (design/figma/lib.js ICON_SVG): one 24 grid, 2 px square-ended strokes.
import React from 'react';

const STROKE = {
  'arrow-right': <path d="M4 12H19M13 6L19 12L13 18" />,
  'arrow-left': <path d="M20 12H5M11 6L5 12L11 18" />,
  'arrow-down-left': <path d="M17 7L7 17M7 8V17H16" />,
  settings: (
    <>
      <path d="M4 7H20M4 17H20" />
      <circle cx="9" cy="7" r="2.2" fill="currentColor" />
      <circle cx="15" cy="17" r="2.2" fill="currentColor" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21C4 16.6 7.6 14 12 14C16.4 14 20 16.6 20 21" />
    </>
  ),
  share: (
    <>
      <path d="M10 5H5V19H19V14" />
      <path d="M14 4H20V10M20 4L11 13" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H4V20H10" />
      <path d="M9 12H20M15 7L20 12L15 17" />
    </>
  ),
  journal: (
    <>
      <path d="M4 20H8L19 9L15 5L4 16Z" />
      <path d="M13 7L17 11" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6L20 4V16" />
      <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
      <circle cx="17.5" cy="16" r="2.5" fill="currentColor" />
    </>
  ),
  check: <path d="M5 12.5L10 17.5L19 7" />,
  close: <path d="M6 6L18 18M18 6L6 18" />,
  link: (
    <>
      <path d="M10 14L14 10" />
      <path d="M8.5 11.5L6 14C4.6 15.4 4.6 17.6 6 19C7.4 20.4 9.6 20.4 11 19L13.5 16.5M15.5 12.5L18 10C19.4 8.6 19.4 6.4 18 5C16.6 3.6 14.4 3.6 13 5L10.5 7.5" />
    </>
  ),
};

const FILLED = {
  play: <path d="M8 5L19 12L8 19Z" />,
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" />
      <rect x="14" y="5" width="4" height="14" />
    </>
  ),
  spotify: (
    <>
      <circle cx="12" cy="12" r="11" />
      <path
        d="M6.5 9.3c3.8-1.1 8-.8 11.2 1.1M7.2 12.5c3.1-.9 6.4-.6 9.1.9M7.8 15.5c2.5-.7 5-.5 7.2.7"
        fill="none"
        stroke="var(--icon-cut, #141414)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
};

export default function Icon({ name, size = 20, className = '', title }) {
  const filled = FILLED[name];
  const body = filled || STROKE[name];
  if (!body) throw new Error(`Unknown icon "${name}"`);
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={filled ? undefined : 2}
      strokeLinecap="square"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {body}
    </svg>
  );
}
