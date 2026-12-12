import { GAMES } from './games.js';

const winsIn = (state) => state.history.filter((run) => run.outcome === 'won');
const distinct = (runs) => new Set(runs.map((run) => run.gameId)).size;

/** `value(state)` is compared with `goal` for both unlocking and progress bars. */
export const ACHIEVEMENTS = [
  { id: 'first-play', title: 'First Steps', description: 'Finish your first game.', icon: 'Play', goal: 1, value: (s) => s.totals.played },
  { id: 'first-win', title: 'Winner', description: 'Win a game.', icon: 'Trophy', goal: 1, value: (s) => s.totals.won },
  { id: 'ten-played', title: 'Regular', description: 'Finish 10 games.', icon: 'Gamepad2', goal: 10, value: (s) => s.totals.played },
  { id: 'fifty-played', title: 'Dedicated', description: 'Finish 50 games.', icon: 'Medal', goal: 50, value: (s) => s.totals.played },
  { id: 'ten-wins', title: 'On a Roll', description: 'Win 10 games.', icon: 'Award', goal: 10, value: (s) => s.totals.won },
  { id: 'explorer', title: 'Explorer', description: 'Play every game once.', icon: 'Compass', goal: GAMES.length, value: (s) => Object.keys(s.plays).length },
  { id: 'all-rounder', title: 'All-Rounder', description: 'Win 5 different games.', icon: 'Star', goal: 5, value: (s) => distinct(winsIn(s)) },
  { id: 'hard-win', title: 'Fearless', description: 'Win a game on hard.', icon: 'Flame', goal: 1, value: (s) => winsIn(s).filter((r) => r.difficulty === 'hard').length },
  { id: 'streak-3', title: 'Warming Up', description: 'Play 3 days in a row.', icon: 'CalendarDays', goal: 3, value: (s) => s.streak.best },
  { id: 'streak-7', title: 'Unstoppable', description: 'Play 7 days in a row.', icon: 'Crown', goal: 7, value: (s) => s.streak.best },
  { id: 'daily-1', title: 'Challenger', description: 'Complete a daily challenge.', icon: 'Target', goal: 1, value: (s) => s.daily.completed },
  { id: 'score-1000', title: 'High Roller', description: 'Score 1,000 points in one game.', icon: 'Rocket', goal: 1000, value: (s) => Math.max(0, ...s.history.map((r) => r.score)) },
];
