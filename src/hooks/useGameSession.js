import { useCallback, useEffect, useReducer, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { createSession, sessionReducer } from '../reducers/sessionReducer.js';

const OUTCOME_SOUND = { won: 'win', lost: 'lose', draw: 'complete' };

/** Lifecycle shared by every game: start, pause, clock, saving and results. */
export function useGameSession(gameId, sound) {
  const { settings } = useSettings();
  const { player, dispatch: playerDispatch } = usePlayer();
  const [session, dispatch] = useReducer(sessionReducer, settings.difficulty, createSession);
  const elapsedMs = useRef(0);
  const over = useRef(false);
  const latest = useRef(session);
  useEffect(() => {
    latest.current = session;
  });

  const { status, runId } = session;

  useEffect(() => {
    if (status !== 'playing') return undefined;
    let last = performance.now();
    const addElapsed = () => {
      const now = performance.now();
      elapsedMs.current += now - last;
      last = now;
    };
    const id = setInterval(() => {
      addElapsed();
      dispatch({ type: 'tick', seconds: Math.floor(elapsedMs.current / 1000) });
    }, 200);
    return () => {
      addElapsed();
      clearInterval(id);
    };
  }, [status, runId]);

  // Pause automatically when the tab is hidden.
  useEffect(() => {
    const onHide = () => document.hidden && dispatch({ type: 'pause' });
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const start = useCallback(
    (resume = null) => {
      over.current = false;
      elapsedMs.current = (resume?.seconds ?? 0) * 1000;
      if (!resume) playerDispatch({ type: 'discardSave', gameId });
      dispatch({ type: 'start', resume });
      sound.play('start');
    },
    [gameId, playerDispatch, sound],
  );

  const finish = useCallback(
    ({ outcome, score, message }) => {
      if (over.current) return;
      over.current = true;
      const seconds = Math.round(elapsedMs.current / 1000);
      const previousBest = player.best[gameId] ?? 0;
      playerDispatch({
        type: 'record',
        run: {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          gameId, outcome, score, seconds,
          difficulty: latest.current.difficulty,
          at: Date.now(),
        },
      });
      dispatch({ type: 'finish', result: { outcome, score, message, seconds, isBest: score > previousBest } });
      sound.play(OUTCOME_SOUND[outcome]);
    },
    [gameId, player.best, playerDispatch, sound],
  );

  const save = useCallback(
    (data) => {
      if (over.current) return;
      playerDispatch({
        type: 'save',
        gameId,
        save: { data, difficulty: latest.current.difficulty, seconds: Math.floor(elapsedMs.current / 1000) },
      });
    },
    [gameId, playerDispatch],
  );

  const setScore = useCallback((score) => dispatch({ type: 'score', score }), []);
  const setProgress = useCallback((progress) => dispatch({ type: 'progress', progress }), []);
  const setDifficulty = useCallback((difficulty) => dispatch({ type: 'difficulty', difficulty }), []);
  const pause = useCallback(() => dispatch({ type: 'pause' }), []);
  const unpause = useCallback(() => dispatch({ type: 'unpause' }), []);

  return { session, start, finish, save, setScore, setProgress, setDifficulty, pause, unpause };
}
