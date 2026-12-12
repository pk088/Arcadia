import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import StatCard from '../components/common/StatCard.jsx';
import CategoryCards from '../components/dashboard/CategoryCards.jsx';
import DailyChallenge from '../components/dashboard/DailyChallenge.jsx';
import GameGrid from '../components/dashboard/GameGrid.jsx';
import ProgressDashboard from '../components/dashboard/ProgressDashboard.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { CATEGORIES, DIFFICULTIES, GAMES, gamesByCategory, getGame } from '../data/games.js';

const featured = GAMES.filter((g) => g.featured);

export default function Home() {
  const { player } = usePlayer();

  useEffect(() => {
    document.title = 'Arcadia · Brain, memory and fun games';
  }, []);

  const recent = useMemo(() => player.recent.map(getGame), [player.recent]);
  const popular = useMemo(
    () =>
      GAMES.filter((g) => player.plays[g.id])
        .sort((a, b) => player.plays[b.id] - player.plays[a.id])
        .slice(0, 3),
    [player.plays],
  );

  return (
    <div className="container page">
      <section className="hero">
        <div>
          <p className="eyebrow">Welcome back, {player.name}</p>
          <h1>Train your mind. <span>Beat your best.</span></h1>
          <p>Ten quick games for logic, memory and reflexes, with streaks, badges and a leaderboard.</p>
          <div className="row">
            <Link className="btn btn-primary" to="/games">Explore games <Icon name="ArrowRight" size={16} /></Link>
            <Link className="btn" to="/achievements">View badges</Link>
          </div>
        </div>
        <div className="hero-stats">
          <StatCard icon="Gamepad2" label="Games" value={GAMES.length} />
          <StatCard icon="Layers" label="Categories" value={CATEGORIES.length} />
          <StatCard icon="Target" label="Difficulty levels" value={DIFFICULTIES.length} />
          <StatCard icon="Award" label="Badges to earn" value={ACHIEVEMENTS.length} />
        </div>
      </section>

      <DailyChallenge />

      <section><h2>Featured games</h2><GameGrid games={featured} /></section>
      <section><h2>Categories</h2><CategoryCards /></section>
      {CATEGORIES.map((category) => (
        <section key={category.id}>
          <div className="section-head">
            <h2>{category.name}</h2>
            <Link className="link-arrow" to={`/games/${category.id}`}>See all <Icon name="ArrowRight" size={16} /></Link>
          </div>
          <GameGrid games={gamesByCategory(category.id)} />
        </section>
      ))}

      <section>
        <h2>Recently played</h2>
        {recent.length ? <GameGrid games={recent.slice(0, 3)} /> : (
          <EmptyState icon="Clock" title="Nothing here yet" message="Games you open will show up here." actionTo="/games" actionLabel="Pick a game" />
        )}
      </section>
      <section>
        <h2>Your most played</h2>
        {popular.length ? <GameGrid games={popular} /> : (
          <EmptyState icon="Flame" title="No favourites emerging yet" message="Finish a few games to see which you return to." />
        )}
      </section>
      <section><h2>Your progress</h2><ProgressDashboard /></section>
    </div>
  );
}
