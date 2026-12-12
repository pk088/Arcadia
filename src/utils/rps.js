import { pick } from './random.js';

export const MOVES = ['rock', 'paper', 'scissors'];
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

export function judge(player, computer) {
  if (player === computer) return 'draw';
  return BEATS[player] === computer ? 'win' : 'lose';
}

const counterTo = (move) => MOVES.find((m) => BEATS[m] === move);

/**
 * Chosen from past rounds only, never from the current pick.
 * Medium sometimes counters your favourite move; hard does so more often.
 */
export function computerMove(history, difficulty) {
  const readChance = { easy: 0, medium: 0.35, hard: 0.65 }[difficulty];
  if (history.length < 2 || Math.random() >= readChance) return pick(MOVES);
  const count = (move) => history.filter((m) => m === move).length;
  const favourite = MOVES.reduce((a, b) => (count(b) > count(a) ? b : a));
  return counterTo(favourite);
}
