import { memo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon.jsx';

function GameCard({ game, favorite, best, onToggleFavorite }) {
  return (
    <article className="game-card glass" style={{ '--accent': game.accent }}>
      <button
        type="button"
        className={favorite ? 'icon-btn fav active' : 'icon-btn fav'}
        aria-pressed={favorite}
        aria-label={`${favorite ? 'Remove' : 'Add'} ${game.name} ${favorite ? 'from' : 'to'} favorites`}
        onClick={() => onToggleFavorite(game.id)}
      >
        <Icon name="Heart" size={18} />
      </button>
      <span className="game-icon"><Icon name={game.icon} size={28} /></span>
      <h3>{game.name}</h3>
      <p>{game.description}</p>
      <div className="game-card-footer">
        <small>{best === undefined ? 'Not played yet' : `Best ${best.toLocaleString()}`}</small>
        <Link className="btn btn-small" to={`/game/${game.id}`}>
          Play <Icon name="ArrowRight" size={16} />
        </Link>
      </div>
    </article>
  );
}

export default memo(GameCard);
