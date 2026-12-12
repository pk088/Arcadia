import { Link } from 'react-router-dom';
import { CATEGORIES, gamesByCategory } from '../../data/games.js';
import Icon from '../common/Icon.jsx';

export default function CategoryCards() {
  return (
    <div className="grid grid-3">
      {CATEGORIES.map((category) => (
        <Link key={category.id} to={`/games/${category.id}`} className="category-card glass" style={{ '--accent': category.accent }}>
          <div className="row">
            {gamesByCategory(category.id).map((g) => <span key={g.id} className="game-icon small"><Icon name={g.icon} size={18} /></span>)}
          </div>
          <h3>{category.name}</h3>
          <p>{category.tagline}</p>
          <span className="link-arrow">{gamesByCategory(category.id).length} games <Icon name="ArrowRight" size={16} /></span>
        </Link>
      ))}
    </div>
  );
}
