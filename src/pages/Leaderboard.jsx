import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { GAMES, getGame } from '../data/games.js';
import { formatDate, formatTime } from '../utils/format.js';

export default function Leaderboard() {
  const { player } = usePlayer();
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    document.title = 'Leaderboard · Arcadia';
  }, []);

  const rows = useMemo(
    () =>
      player.history
        .filter((run) => filter === 'all' || run.gameId === filter)
        .sort((a, b) => b.score - a.score || a.seconds - b.seconds)
        .slice(0, 20),
    [player.history, filter],
  );

  return (
    <div className="container page">
      <h1>Leaderboard</h1>
      <p>Top runs across every player name used on this device.</p>
      <select className="input" aria-label="Filter by game" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All games</option>
        {GAMES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      {rows.length ? (
        <div className="glass table-wrap">
          <table>
            <thead><tr><th>#</th><th>Player</th><th>Game</th><th>Score</th><th>Level</th><th>Result</th><th>Time</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map((run, i) => (
                <tr key={run.id}>
                  <td>{i + 1}</td><td>{run.player}</td><td>{getGame(run.gameId).name}</td><td><strong>{run.score.toLocaleString()}</strong></td>
                  <td>{run.difficulty}</td><td>{run.outcome}</td><td>{formatTime(run.seconds)}</td><td>{formatDate(run.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="Trophy" title="No scores yet" message="Finish a game to claim the top spot." actionTo="/games" actionLabel="Play now" />
      )}
    </div>
  );
}
