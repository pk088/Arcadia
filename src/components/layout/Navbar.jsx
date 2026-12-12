import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext.jsx';
import Icon from '../common/Icon.jsx';

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { settings, updateSettings } = useSettings();
  const dark = settings.theme === 'dark';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="30" height="30" />
          Arcadia
        </Link>
        <nav id="main-nav" className={open ? 'nav-links open' : 'nav-links'} aria-label="Main">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="row">
          <button
            type="button" className="icon-btn"
            aria-label={settings.sound ? 'Turn sound off' : 'Turn sound on'}
            onClick={() => updateSettings({ sound: !settings.sound })}
          >
            <Icon name={settings.sound ? 'Volume2' : 'VolumeX'} />
          </button>
          <button
            type="button" className="icon-btn"
            aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            onClick={() => updateSettings({ theme: dark ? 'light' : 'dark' })}
          >
            <Icon name={dark ? 'Sun' : 'Moon'} />
          </button>
          <button
            type="button" className="icon-btn menu-btn" aria-label="Menu"
            aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'X' : 'Menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
