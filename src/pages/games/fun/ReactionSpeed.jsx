import { useEffect, useRef, useState } from 'react';
import { useDelay } from '../../../hooks/useDelay.js';
import { randomInt } from '../../../utils/random.js';
import styles from '../../../styles/boards.module.css';

const ROUNDS = 5;
const TARGET_MS = { easy: 450, medium: 350, hard: 280 };
const PENALTY_MS = 1000;
const TEXT = {
  ready: 'Press to begin the round',
  waiting: 'Wait for green…',
  go: 'NOW!',
};

export default function ReactionSpeed({ difficulty, active, sound, onScore, onProgress, onFinish }) {
  const [phase, setPhase] = useState('ready');
  const [times, setTimes] = useState([]);
  const [note, setNote] = useState('');
  const [wait, setWait] = useState(0);
  const goAt = useRef(0);
  const target = TARGET_MS[difficulty];
  const average = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const score = times.reduce((sum, t) => sum + Math.max(0, 600 - t), 0);

  useDelay(() => {
    setPhase('go');
    sound.tone(880, 0.12);
  }, active && phase === 'waiting' ? wait : null);

  useEffect(() => {
    if (phase === 'go') goAt.current = performance.now();
  }, [phase]);

  // Pausing mid-round restarts that round, so pause cannot be used to cheat.
  if (!active && phase === 'go') setPhase('ready');

  useEffect(() => {
    onScore(score);
    onProgress(times.length / ROUNDS);
    if (times.length === ROUNDS) {
      onFinish({
        outcome: average <= target ? 'won' : 'lost',
        score,
        message: `Average ${average} ms. Target ${target} ms.`,
      });
    }
  }, [score, times.length, average, target, onScore, onProgress, onFinish]);

  const record = (time, message) => {
    setTimes((list) => [...list, time]);
    setNote(message);
    setPhase('ready');
  };

  const tap = () => {
    if (!active || times.length >= ROUNDS) return;
    if (phase === 'ready') {
      sound.play('click');
      setWait(randomInt(1200, 3800));
      setNote('');
      setPhase('waiting');
    } else if (phase === 'waiting') {
      sound.play('wrong');
      record(PENALTY_MS, 'Too early! 1000 ms penalty.');
    } else {
      const time = Math.round(performance.now() - goAt.current);
      sound.play('correct');
      record(time, `${time} ms`);
    }
  };

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Round {Math.min(times.length + 1, ROUNDS)}/{ROUNDS} · Average {average || '—'} ms · Target {target} ms</p>
      <button
        type="button"
        className={`${styles.reaction} ${styles[phase]}`}
        onPointerDown={tap}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) tap();
          }
        }}
      >
        <strong>{TEXT[phase]}</strong>
        <span aria-live="polite">{note}</span>
      </button>
      <ol className={styles.times}>
        {times.map((t, i) => <li key={i}>{t} ms</li>)}
      </ol>
    </div>
  );
}
