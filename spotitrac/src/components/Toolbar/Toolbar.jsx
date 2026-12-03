// The toolbar on every signed-in screen: logo (home), settings, profile and share, each opening
// a menu that hangs below the bar (Figma: Toolbar, menu = none / settings / profile / share).
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ToolbarLogo from '../import/ToolbarLogo.svg';
import Icon from '../ui/Icon';
import { Avatar } from '../ui/Bullet';
import './Toolbar.css';

const MENUS = {
  settings: [
    { label: 'Settings', icon: 'settings', to: '/settings' },
    { label: 'Preferences', icon: 'music', to: '/settings#journal' },
  ],
  profile: [
    { label: 'Profile', icon: 'user', to: '/profile' },
    { label: 'Log out', icon: 'logout', action: 'logout', danger: true },
  ],
  share: [{ label: 'Share playlist', icon: 'share', to: '/share-playlist' }],
};

const Toolbar = ({ riderName, riderImage, onLogout }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);
  const barRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (item) => {
    setOpen(null);
    if (item.action === 'logout') onLogout();
    else navigate(item.to);
  };

  const trigger = (name, label, content, extraClass = '') => (
    <div className="toolbar__menu-wrap">
      <button
        type="button"
        className={`toolbar__btn ${extraClass} ${open === name ? 'is-open' : ''}`}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open === name}
        onClick={() => setOpen(open === name ? null : name)}
      >
        {content}
      </button>
      {open === name && (
        <div className="toolbar__menu" role="menu" aria-label={label}>
          {MENUS[name].map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={`toolbar__menu-item ${item.danger ? 'is-danger' : ''}`}
              onClick={() => choose(item)}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header className="toolbar" ref={barRef}>
      <nav className="toolbar__inner" aria-label="Main">
        <Link to="/home" className="toolbar__logo" aria-label="SpotiTrac home">
          <img src={ToolbarLogo} alt="SpotiTrac" />
        </Link>
        <div className="toolbar__actions">
          {trigger('settings', 'Settings menu', <Icon name="settings" size={18} />)}
          {trigger(
            'profile',
            'Profile menu',
            <Avatar name={riderName} image={riderImage} size={32} />,
            'toolbar__btn--avatar',
          )}
          {trigger('share', 'Share menu', <Icon name="share" size={16} />)}
        </div>
      </nav>
    </header>
  );
};

export default Toolbar;
