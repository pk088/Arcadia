import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { playerReducer, sanitizePlayer } from '../reducers/playerReducer.js';
import { loadState, saveState } from '../services/storage.js';
import { useToast } from './ToastContext.jsx';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [player, dispatch] = useReducer(playerReducer, undefined, () => loadState('player', sanitizePlayer));
  const notify = useToast();
  const known = useRef(player.achievements);
  const warned = useRef(false);

  useEffect(() => {
    if (!saveState('player', player) && !warned.current) {
      warned.current = true;
      notify('Progress cannot be saved in this browser.', 'TriangleAlert');
    }
  }, [player, notify]);

  useEffect(() => {
    ACHIEVEMENTS.filter((a) => player.achievements[a.id] && !known.current[a.id]).forEach((a) =>
      notify(`Achievement unlocked: ${a.title}`, 'Trophy'),
    );
    known.current = player.achievements;
  }, [player.achievements, notify]);

  const value = useMemo(() => ({ player, dispatch }), [player]);
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export const usePlayer = () => useContext(PlayerContext);
