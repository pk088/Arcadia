import { useEffect, useState } from 'react';
import Icon from '../components/common/Icon.jsx';
import Modal from '../components/common/Modal.jsx';
import Segmented from '../components/common/Segmented.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { DIFFICULTIES, GAMES } from '../data/games.js';
import { playEffect } from '../services/audio.js';

export default function Settings() {
  const { settings, updateSettings, toggleGameMute } = useSettings();
  const { dispatch } = usePlayer();
  const notify = useToast();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    document.title = 'Settings · Arcadia';
  }, []);

  const reset = () => {
    dispatch({ type: 'reset' });
    setConfirming(false);
    notify('Progress cleared', 'Check');
  };

  return (
    <div className="container page narrow">
      <h1>Settings</h1>
      <section className="glass panel">
        <h2>Appearance</h2>
        <div className="setting"><span>Theme</span>
          <Segmented label="Theme" options={['dark', 'light']} value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
        </div>
        <label className="setting"><span>Reduce motion</span>
          <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} />
        </label>
        <div className="setting"><span>Default difficulty</span>
          <Segmented label="Default difficulty" options={DIFFICULTIES} value={settings.difficulty} onChange={(difficulty) => updateSettings({ difficulty })} />
        </div>
      </section>

      <section className="glass panel">
        <h2>Sound</h2>
        <label className="setting"><span>All sound</span>
          <input type="checkbox" checked={settings.sound} onChange={(e) => updateSettings({ sound: e.target.checked })} />
        </label>
        <label className="setting"><span>Volume {Math.round(settings.volume * 100)}%</span>
          <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => updateSettings({ volume: Number(e.target.value) })} />
        </label>
        <h3>Per game</h3>
        {GAMES.map((game) => {
          const muted = settings.mutedGames.includes(game.id);
          return (
            <div key={game.id} className="setting">
              <span>{game.name}</span>
              <div className="row">
                <button
                  type="button" className="btn btn-small" disabled={!settings.sound || muted}
                  onClick={() => playEffect('win', game.voice, settings.volume)}
                >Preview</button>
                <button type="button" className="icon-btn" aria-label={`${muted ? 'Unmute' : 'Mute'} ${game.name}`} onClick={() => toggleGameMute(game.id)}>
                  <Icon name={muted ? 'VolumeX' : 'Volume2'} />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section className="glass panel">
        <h2>Data</h2>
        <p>Removes scores, badges, streaks, favorites and saved games. Your name and settings stay.</p>
        <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Reset progress</button>
      </section>

      {confirming && (
        <Modal title="Reset all progress?" onClose={() => setConfirming(false)}>
          <p>This cannot be undone.</p>
          <div className="row center">
            <button type="button" className="btn" onClick={() => setConfirming(false)}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={reset}>Reset</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
