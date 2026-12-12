import { useCallback } from 'react';
import { usePlayer } from '../../context/PlayerContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getGame } from '../../data/games.js';
import GameCard from './GameCard.jsx';

export default function GameGrid({ games }) {
  const { player, dispatch } = usePlayer();
  const notify = useToast();

  const toggleFavorite = useCallback(
    (gameId) => {
      dispatch({ type: 'toggleFavorite', gameId });
      notify(`Favorites updated: ${getGame(gameId).name}`, 'Heart');
    },
    [dispatch, notify],
  );

  return (
    <div className="grid">
      {games.map((game) => (
        <GameCard
          key={game.id}
          game={game}
          favorite={player.favorites.includes(game.id)}
          best={player.best[game.id]}
          onToggleFavorite={toggleFavorite}
        />
      ))}
    </div>
  );
}
