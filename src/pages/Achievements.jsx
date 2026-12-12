import { useEffect } from 'react';
import Icon from '../components/common/Icon.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import DailyChallenge from '../components/dashboard/DailyChallenge.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { formatDate } from '../utils/format.js';

export default function Achievements() {
  const { player } = usePlayer();
  const unlocked = ACHIEVEMENTS.filter((a) => player.achievements[a.id]).length;

  useEffect(() => {
    document.title = 'Achievements · Arcadia';
  }, []);

  return (
    <div className="container page">
      <h1>Achievements</h1>
      <p>{unlocked} of {ACHIEVEMENTS.length} unlocked</p>
      <ProgressBar value={unlocked / ACHIEVEMENTS.length} label="Badges unlocked" />
      <DailyChallenge />
      <div className="grid">
        {ACHIEVEMENTS.map((a) => {
          const at = player.achievements[a.id];
          const value = at ? a.goal : Math.min(a.goal, a.value(player));
          return (
            <article key={a.id} className={at ? 'badge-card glass unlocked' : 'badge-card glass'}>
              <span className="game-icon"><Icon name={at ? a.icon : 'Lock'} size={26} /></span>
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              <ProgressBar value={value / a.goal} label={a.title} />
              <small>{at ? `Unlocked ${formatDate(at)}` : `${value.toLocaleString()} / ${a.goal.toLocaleString()}`}</small>
            </article>
          );
        })}
      </div>
    </div>
  );
}
