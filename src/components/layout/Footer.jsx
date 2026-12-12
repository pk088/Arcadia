import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/games.js';
import { NAV_LINKS } from './Navbar.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong className="brand">Arcadia</strong>
          <p>Ten games. Your progress stays in this browser.</p>
        </div>
        <nav aria-label="Categories">
          <h4>Play</h4>
          {CATEGORIES.map((c) => <Link key={c.id} to={`/games/${c.id}`}>{c.name}</Link>)}
        </nav>
        <nav aria-label="Site">
          <h4>Explore</h4>
          {NAV_LINKS.slice(1).map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
