import { Suspense, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePlayer } from '../../context/PlayerContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { DIFFICULTIES } from '../../data/games.js';
import { useGameSession } from '../../hooks/useGameSession.js';
import { useGameSound } from '../../hooks/useGameSound.js';
import { formatTime } from '../../utils/format.js';
import ErrorBoundary from '../common/ErrorBoundary.jsx';
import Icon from '../common/Icon.jsx';
import ProgressBar from '../common/ProgressBar.jsx';
import Segmented from '../common/Segmented.jsx';
import ResultModal from './ResultModal.jsx';

export default function GameShell({ game, Board }) {
  const sound = useGameSound(game);
  const { session, start, finish, save, setScore, setProgress, setDifficulty, pause, unpause } = useGameSession(game.id, sound);
  const { player, dispatch } = usePlayer();
  const { settings, toggleGameMute } = useSettings();
  const [params] = useSearchParams();
  const [dismissedRun, setDismissedRun] = useState(0);

  const { status, difficulty, runId, score, progress, seconds, result, resume } = session;
  const saved = player.saves[game.id];
  const muted = settings.mutedGames.includes(game.id);
  const inGame = status === 'playing' || status === 'paused';
  const requested = params.get('difficulty');

  useEffect(() => {
    dispatch({ type: 'visit', gameId: game.id });
    document.title = `${game.name} · Arcadia`;
  }, [game, dispatch]);

  useEffect(() => {
    if (DIFFICULTIES.includes(requested)) setDifficulty(requested);
  }, [requested, setDifficulty]);

  const playAgain = () => start();

  return (
    <div className="container page" style={{ '--accent': game.accent }}>
      <Link to="/games" className="link-arrow"><Icon name="ArrowLeft" size={16} /> Back to games</Link>
      <header className="game-header">
        <span className="game-icon"><Icon name={game.icon} size={30} /></span>
        <div>
          <h1>{game.name}</h1>
          <p>{game.description}</p>
        </div>
        <button
          type="button" className="icon-btn" aria-pressed={muted}
          aria-label={muted ? 'Unmute this game' : 'Mute this game'} onClick={() => toggleGameMute(game.id)}
        >
          <Icon name={muted || !settings.sound ? 'VolumeX' : 'Volume2'} />
        </button>
      </header>

      <div className="game-layout">
        <section className="glass panel stage">
          <div className="toolbar">
            <Segmented label="Difficulty" options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} disabled={inGame} />
            <div className="row">
              {status !== 'idle' && (
                <button type="button" className="btn" onClick={playAgain}>
                  <Icon name="RotateCcw" size={16} /> {status === 'over' ? 'Play again' : 'Restart'}
                </button>
              )}
              {inGame && (
                <button type="button" className="btn" onClick={status === 'paused' ? unpause : pause}>
                  <Icon name={status === 'paused' ? 'Play' : 'Pause'} size={16} /> {status === 'paused' ? 'Resume' : 'Pause'}
                </button>
              )}
            </div>
          </div>

          {status === 'idle' ? (
            <div className="start-screen">
              <span className="game-icon large"><Icon name={game.icon} size={54} /></span>
              <h2>Ready?</h2>
              <p>Difficulty: <strong>{difficulty}</strong></p>
              <div className="row center">
                <button type="button" className="btn btn-primary" onClick={() => start()}>
                  <Icon name="Play" size={16} /> Start game
                </button>
                {saved && (
                  <button type="button" className="btn" onClick={() => start(saved)}>
                    Resume saved ({saved.difficulty}, {formatTime(saved.seconds || 0)})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <dl className="hud">
                <div><dt>Score</dt><dd key={score} className="pop">{score.toLocaleString()}</dd></div>
                <div><dt>Time</dt><dd>{formatTime(seconds)}</dd></div>
                <div><dt>Best</dt><dd>{(player.best[game.id] ?? 0).toLocaleString()}</dd></div>
              </dl>
              <ProgressBar value={progress} label="Game progress" />
              <div className="board-wrap">
                <div inert={status !== 'playing'} className={status === 'paused' ? 'board-blur' : ''}>
                  <ErrorBoundary key={runId}>
                    <Suspense fallback={<div className="skeleton skeleton-card" />}>
                      <Board
                        difficulty={difficulty} saved={resume} elapsed={seconds} sound={sound}
                        active={status === 'playing'}
                        onScore={setScore} onProgress={setProgress} onFinish={finish} onSave={save}
                      />
                    </Suspense>
                  </ErrorBoundary>
                </div>
                {status === 'paused' && (
                  <div className="pause-overlay">
                    <h2>Paused</h2>
                    <button type="button" className="btn btn-primary" onClick={unpause} autoFocus>Resume</button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        <aside className="glass panel">
          <h2>How to play</h2>
          <ul className="instructions">
            {game.instructions.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <h3>Your record</h3>
          <p>Games finished: {player.plays[game.id] ?? 0}</p>
          <p>Wins on record: {player.history.filter((r) => r.gameId === game.id && r.outcome === 'won').length}</p>
          <p>Best score: {(player.best[game.id] ?? 0).toLocaleString()}</p>
        </aside>
      </div>

      {status === 'over' && dismissedRun !== runId && (
        <ResultModal result={result} onPlayAgain={playAgain} onClose={() => setDismissedRun(runId)} />
      )}
    </div>
  );
}
