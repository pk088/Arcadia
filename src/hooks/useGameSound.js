import { useCallback, useMemo } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';
import { playEffect, playTone } from '../services/audio.js';

/** Sound effects in a game's own voice, honouring global and per-game mute. */
export function useGameSound(game) {
  const { settings } = useSettings();
  const volume = settings.sound && !settings.mutedGames.includes(game.id) ? settings.volume : 0;

  const play = useCallback((name) => volume && playEffect(name, game.voice, volume), [game.voice, volume]);
  const tone = useCallback(
    (frequency, length = 0.3) => volume && playTone(frequency, { wave: game.voice.wave, length, volume }),
    [game.voice, volume],
  );

  return useMemo(() => ({ play, tone }), [play, tone]);
}
