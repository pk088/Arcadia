import { DIFFICULTIES, GAMES } from '../data/games.js';
import { dayKey } from './dates.js';

/** The same date always gives the same challenge. */
export function dailyChallenge(day = dayKey()) {
  let hash = 0;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return {
    day,
    gameId: GAMES[hash % GAMES.length].id,
    difficulty: DIFFICULTIES[(hash >>> 4) % 2], // easy or medium
  };
}
