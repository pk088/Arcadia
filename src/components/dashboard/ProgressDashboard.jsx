import { usePlayer } from '../../context/PlayerContext.jsx';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { CATEGORIES, gamesByCategory } from '../../data/games.js';
import { activeStreak } from '../../utils/dates.js';
import ProgressBar from '../common/ProgressBar.jsx';
import StatCard from '../common/StatCard.jsx';

export default function ProgressDashboard() {
  const { player } = usePlayer();
  const { totals, plays, streak, achievements } = player;
  const unlocked = ACHIEVEMENTS.filter((a) => achievements[a.id]).length;

  return (
    <>
      <div className="stats">
        <StatCard icon="Gamepad2" label="Games played" value={totals.played} />
        <StatCard icon="Trophy" label="Win rate" value={totals.played ? Math.round((totals.won / totals.played) * 100) : 0} suffix="%" />
        <StatCard icon="Flame" label="Day streak" value={activeStreak(streak)} />
        <StatCard icon="Award" label={`Badges of ${ACHIEVEMENTS.length}`} value={unlocked} />
      </div>
      <div className="glass panel">
        {CATEGORIES.map((category) => {
          const games = gamesByCategory(category.id);
          const tried = games.filter((g) => plays[g.id]).length;
          return (
            <div key={category.id} className="meter">
              <span>{category.name}</span>
              <ProgressBar value={tried / games.length} label={`${category.name} explored`} />
              <small>{tried}/{games.length} tried</small>
            </div>
          );
        })}
      </div>
    </>
  );
}
