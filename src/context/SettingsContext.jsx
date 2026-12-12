import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DIFFICULTIES, getGame } from '../data/games.js';
import { unlockAudio } from '../services/audio.js';
import { isObject, loadState, saveState } from '../services/storage.js';

const SettingsContext = createContext(null);

function sanitizeSettings(raw) {
  const value = isObject(raw) ? raw : {};
  return {
    theme: value.theme === 'light' ? 'light' : 'dark',
    sound: typeof value.sound === 'boolean' ? value.sound : true,
    volume: Number.isFinite(value.volume) ? Math.min(1, Math.max(0, value.volume)) : 0.6,
    difficulty: DIFFICULTIES.includes(value.difficulty) ? value.difficulty : 'easy',
    reducedMotion: value.reducedMotion === true,
    mutedGames: Array.isArray(value.mutedGames) ? value.mutedGames.filter((id) => getGame(id)) : [],
  };
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => loadState('settings', sanitizeSettings));

  useEffect(() => {
    saveState('settings', settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.motion = settings.reducedMotion ? 'reduced' : 'full';
  }, [settings]);

  // Browsers only allow audio after a gesture, so unlock on the first one.
  useEffect(() => {
    const events = ['pointerdown', 'keydown'];
    const unlock = () => {
      unlockAudio();
      events.forEach((name) => window.removeEventListener(name, unlock));
    };
    events.forEach((name) => window.addEventListener(name, unlock));
    return () => events.forEach((name) => window.removeEventListener(name, unlock));
  }, []);

  const updateSettings = useCallback((patch) => setSettings((current) => ({ ...current, ...patch })), []);

  const toggleGameMute = useCallback((gameId) => {
    setSettings((current) => ({
      ...current,
      mutedGames: current.mutedGames.includes(gameId)
        ? current.mutedGames.filter((id) => id !== gameId)
        : [...current.mutedGames, gameId],
    }));
  }, []);

  const value = useMemo(() => ({ settings, updateSettings, toggleGameMute }), [settings, updateSettings, toggleGameMute]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
