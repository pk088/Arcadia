import { Link } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext.jsx';
import { getGame } from '../../data/games.js';
import { dailyChallenge } from '../../utils/daily.js';
import Icon from '../common/Icon.jsx';

export default function DailyChallenge() {
  const { player } = usePlayer();
  const challenge = dailyChallenge();
  const game = getGame(challenge.gameId);
  const done = player.daily.lastDay === challenge.day;

  return (
    <div className="daily glass" style={{ '--accent': game.accent }}>
      <span className="game-icon"><Icon name={done ? 'Check' : 'Target'} size={28} /></span>
      <div>
        <small>Daily challenge</small>
        <h3>Win {game.name} on {challenge.difficulty}</h3>
        <p>{done ? 'Completed. A new challenge arrives tomorrow.' : `Completed so far: ${player.daily.completed}`}</p>
      </div>
      <Link className="btn btn-primary" to={`/game/${game.id}?difficulty=${challenge.difficulty}`}>
        {done ? 'Play again' : 'Take it on'}
      </Link>
    </div>
  );
}
