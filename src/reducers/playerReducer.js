import { ACHIEVEMENTS } from '../data/achievements.js';
import { DIFFICULTIES, getGame } from '../data/games.js';
import { isObject } from '../services/storage.js';
import { dayKey, previousDayKey } from '../utils/dates.js';
import { dailyChallenge } from '../utils/daily.js';

const HISTORY_LIMIT = 200;
const OUTCOMES = ['won', 'lost', 'draw'];

export const initialPlayer = {
  name: 'Player One',
  history: [],
  totals: { played: 0, won: 0, seconds: 0 },
  plays: {},
  best: {},
  favorites: [],
  recent: [],
  achievements: {},
  streak: { current: 0, best: 0, lastDay: '' },
  daily: { lastDay: '', completed: 0 },
  saves: {},
};

const count = (value) => (Number.isFinite(value) && value >= 0 ? value : 0);
const text = (value) => (typeof value === 'string' ? value : '');
const gameIds = (value) => (Array.isArray(value) ? [...new Set(value.filter((id) => getGame(id)))] : []);
const gameNumbers = (value) =>
  Object.fromEntries(
    Object.entries(isObject(value) ? value : {}).filter(([id, n]) => getGame(id) && Number.isFinite(n)),
  );

const isRun = (run) =>
  isObject(run) && Boolean(getGame(run.gameId)) && Number.isFinite(run.score) && Number.isFinite(run.at) &&
  Number.isFinite(run.seconds) && OUTCOMES.includes(run.outcome) && DIFFICULTIES.includes(run.difficulty) &&
  typeof run.id === 'string' && typeof run.player === 'string';

/** Rebuilds a valid player from whatever was in storage. */
export function sanitizePlayer(raw) {
  if (!isObject(raw)) return initialPlayer;
  return {
    name: text(raw.name).trim().slice(0, 20) || initialPlayer.name,
    history: Array.isArray(raw.history) ? raw.history.filter(isRun).slice(0, HISTORY_LIMIT) : [],
    totals: {
      played: count(raw.totals?.played),
      won: count(raw.totals?.won),
      seconds: count(raw.totals?.seconds),
    },
    plays: gameNumbers(raw.plays),
    best: gameNumbers(raw.best),
    favorites: gameIds(raw.favorites),
    recent: gameIds(raw.recent).slice(0, 6),
    achievements: Object.fromEntries(
      Object.entries(isObject(raw.achievements) ? raw.achievements : {}).filter(([, at]) => Number.isFinite(at)),
    ),
    streak: {
      current: count(raw.streak?.current),
      best: count(raw.streak?.best),
      lastDay: text(raw.streak?.lastDay),
    },
    daily: { lastDay: text(raw.daily?.lastDay), completed: count(raw.daily?.completed) },
    saves: Object.fromEntries(
      Object.entries(isObject(raw.saves) ? raw.saves : {}).filter(
        ([id, save]) => getGame(id) && isObject(save) && isObject(save.data) && Number.isFinite(save.seconds) && DIFFICULTIES.includes(save.difficulty),
      ),
    ),
  };
}

function unlock(state, at) {
  const fresh = ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.value(state) >= a.goal);
  if (!fresh.length) return state;
  return {
    ...state,
    achievements: { ...state.achievements, ...Object.fromEntries(fresh.map((a) => [a.id, at])) },
  };
}

const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([k]) => k !== key));

function recordRun(state, run) {
  const today = dayKey(new Date(run.at));
  const { streak, daily } = state;
  let nextStreak = streak;
  if (streak.lastDay !== today) {
    const current = streak.lastDay === previousDayKey(today) ? streak.current + 1 : 1;
    nextStreak = { current, best: Math.max(current, streak.best), lastDay: today };
  }

  const challenge = dailyChallenge(today);
  const beatDaily =
    run.outcome === 'won' && daily.lastDay !== today &&
    run.gameId === challenge.gameId && run.difficulty === challenge.difficulty;

  return unlock(
    {
      ...state,
      history: [run, ...state.history].slice(0, HISTORY_LIMIT),
      totals: {
        played: state.totals.played + 1,
        won: state.totals.won + (run.outcome === 'won' ? 1 : 0),
        seconds: state.totals.seconds + run.seconds,
      },
      plays: { ...state.plays, [run.gameId]: (state.plays[run.gameId] ?? 0) + 1 },
      best: { ...state.best, [run.gameId]: Math.max(state.best[run.gameId] ?? 0, run.score) },
      streak: nextStreak,
      daily: beatDaily ? { lastDay: today, completed: daily.completed + 1 } : daily,
      saves: without(state.saves, run.gameId),
    },
    run.at,
  );
}

export function playerReducer(state, action) {
  switch (action.type) {
    case 'record':
      return recordRun(state, { ...action.run, player: state.name });
    case 'visit':
      return { ...state, recent: [action.gameId, ...state.recent.filter((id) => id !== action.gameId)].slice(0, 6) };
    case 'toggleFavorite':
      return {
        ...state,
        favorites: state.favorites.includes(action.gameId)
          ? state.favorites.filter((id) => id !== action.gameId)
          : [...state.favorites, action.gameId],
      };
    case 'rename':
      return { ...state, name: action.name };
    case 'save':
      return { ...state, saves: { ...state.saves, [action.gameId]: action.save } };
    case 'discardSave':
      return state.saves[action.gameId] ? { ...state, saves: without(state.saves, action.gameId) } : state;
    case 'reset':
      return { ...initialPlayer, name: state.name };
    default:
      return state;
  }
}
