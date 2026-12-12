import { useEffect, useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import GameGrid from '../components/dashboard/GameGrid.jsx';
import ProgressDashboard from '../components/dashboard/ProgressDashboard.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GAMES, getGame } from '../data/games.js';
import { formatDate, formatTime } from '../utils/format.js';

const NAME_PATTERN = /^[\p{L}\p{N} _-]{2,20}$/u;

export default function Profile() {
  const { player, dispatch } = usePlayer();
  const notify = useToast();
  const [name, setName] = useState(player.name);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Profile · Arcadia';
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const value = name.trim();
    if (!NAME_PATTERN.test(value)) {
      setError('Use 2–20 letters, numbers, spaces, hyphens or underscores.');
      return;
    }
    setError('');
    dispatch({ type: 'rename', name: value });
    notify('Name saved', 'Check');
  };

  const played = GAMES.filter((g) => player.plays[g.id]);
  const favorites = player.favorites.map(getGame);

  return (
    <div className="container page">
      <h1>{player.name}</h1>
      <p>Total play time {formatTime(player.totals.seconds)} · Longest streak {player.streak.best} days</p>
      <form className="row" onSubmit={submit} noValidate>
        <input className="input" aria-label="Player name" aria-invalid={Boolean(error)} maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn-primary">Save name</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <section><h2>Statistics</h2><ProgressDashboard /></section>

      <section>
        <h2>Best scores</h2>
        {played.length ? (
          <div className="glass table-wrap">
            <table>
              <thead><tr><th>Game</th><th>Played</th><th>Best</th></tr></thead>
              <tbody>
                {played.map((g) => <tr key={g.id}><td>{g.name}</td><td>{player.plays[g.id]}</td><td>{(player.best[g.id] ?? 0).toLocaleString()}</td></tr>)}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No games finished" message="Your best scores will appear here." actionTo="/games" actionLabel="Play now" />}
      </section>

      {player.history.length > 0 && (
        <section>
          <h2>Recent results</h2>
          <ul className="glass panel history">
            {player.history.slice(0, 8).map((r) => (
              <li key={r.id}><span>{getGame(r.gameId).name}</span><span>{r.outcome} · {r.score} pts · {formatDate(r.at)}</span></li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>Favorites</h2>
        {favorites.length ? <GameGrid games={favorites} /> : (
          <EmptyState icon="Heart" title="No favorites yet" message="Tap the heart on any game card." actionTo="/games" actionLabel="Browse games" />
        )}
      </section>
    </div>
  );
}
