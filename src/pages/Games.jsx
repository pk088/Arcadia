import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import CategoryCards from '../components/dashboard/CategoryCards.jsx';
import GameGrid from '../components/dashboard/GameGrid.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { CATEGORIES, GAMES } from '../data/games.js';

export default function Games({ category }) {
  const { player } = usePlayer();
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const current = CATEGORIES.find((c) => c.id === category);
  const title = current?.name ?? 'All games';

  useEffect(() => {
    document.title = `${title} · Arcadia`;
  }, [title]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return GAMES.filter(
      (g) =>
        (!category || g.category === category) &&
        (!favoritesOnly || player.favorites.includes(g.id)) &&
        (!term || `${g.name} ${g.description}`.toLowerCase().includes(term)),
    );
  }, [category, query, favoritesOnly, player.favorites]);

  return (
    <div className="container page">
      <h1>{title}</h1>
      <p>{current?.tagline ?? 'Search, filter and jump in.'}</p>
      {!category && <CategoryCards />}

      <div className="toolbar">
        <label className="search glass">
          <Icon name="Search" size={18} />
          <input type="search" placeholder="Search games" aria-label="Search games" maxLength={40} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <nav className="segmented" aria-label="Category filter">
          <NavLink to="/games" end>All</NavLink>
          {CATEGORIES.map((c) => <NavLink key={c.id} to={`/games/${c.id}`}>{c.id}</NavLink>)}
        </nav>
        <button type="button" className={favoritesOnly ? 'btn btn-primary' : 'btn'} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly((v) => !v)}>
          <Icon name="Heart" size={16} /> Favorites
        </button>
      </div>

      {visible.length ? <GameGrid games={visible} /> : (
        <EmptyState
          icon="Search" title="No games match"
          message={favoritesOnly ? 'Tap the heart on a game card to add a favorite.' : 'Try a different search.'}
        />
      )}
      {category && <p><Link className="link-arrow" to="/games"><Icon name="ArrowLeft" size={16} /> All categories</Link></p>}
    </div>
  );
}
