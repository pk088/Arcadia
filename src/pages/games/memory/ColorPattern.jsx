import { useEffect, useState } from 'react';
import { useDelay } from '../../../hooks/useDelay.js';
import { useKeyDown } from '../../../hooks/useKeyDown.js';
import { randomInt } from '../../../utils/random.js';
import styles from '../../../styles/boards.module.css';

const PADS = [
  { name: 'Red', color: '#ff4d6d', tone: 262 },
  { name: 'Blue', color: '#3d8bff', tone: 330 },
  { name: 'Green', color: '#2fd67b', tone: 392 },
  { name: 'Yellow', color: '#ffc531', tone: 523 },
];
const RULES = {
  easy: { target: 6, speed: 650, lives: 3 },
  medium: { target: 9, speed: 480, lives: 2 },
  hard: { target: 12, speed: 320, lives: 1 },
};

export default function ColorPattern({ difficulty, active, sound, onScore, onProgress, onFinish }) {
  const rules = RULES[difficulty];
  const [pattern, setPattern] = useState(() => [randomInt(0, 3)]);
  const [phase, setPhase] = useState({ showing: true, step: 0, lit: false, replay: 0 });
  const [entered, setEntered] = useState(0);
  const [lives, setLives] = useState(rules.lives);
  const [cleared, setCleared] = useState(0);
  const [pressed, setPressed] = useState({ pad: null, id: 0 });
  const over = cleared >= rules.target || lives <= 0;
  const score = cleared * 100;

  const delay = !active || !phase.showing || over ? null : phase.lit ? rules.speed : phase.step === 0 ? 800 : 180;
  useDelay(
    () => {
      if (phase.lit) setPhase({ ...phase, lit: false, step: phase.step + 1 });
      else if (phase.step < pattern.length) {
        sound.tone(PADS[pattern[phase.step]].tone, rules.speed / 1000);
        setPhase({ ...phase, lit: true });
      } else setPhase({ ...phase, showing: false });
    },
    delay,
    `${phase.replay}-${phase.step}-${phase.lit}`,
  );

  useDelay(() => setPressed((p) => ({ ...p, pad: null })), pressed.pad === null ? null : 220, pressed.id);

  useEffect(() => {
    onScore(score);
    onProgress(cleared / rules.target);
    if (cleared >= rules.target) onFinish({ outcome: 'won', score, message: `Level ${rules.target} cleared!` });
    else if (lives <= 0) onFinish({ outcome: 'lost', score, message: `You reached level ${cleared + 1}.` });
  }, [score, cleared, lives, rules.target, onScore, onProgress, onFinish]);

  const replay = () => {
    setEntered(0);
    setPhase((p) => ({ showing: true, step: 0, lit: false, replay: p.replay + 1 }));
  };

  const press = (pad) => {
    if (!active || phase.showing || over) return;
    setPressed((p) => ({ pad, id: p.id + 1 }));
    if (pad !== pattern[entered]) {
      sound.play('wrong');
      setLives(lives - 1);
      if (lives > 1) replay();
      return;
    }
    sound.tone(PADS[pad].tone);
    if (entered + 1 < pattern.length) {
      setEntered(entered + 1);
      return;
    }
    sound.play('correct');
    setCleared(cleared + 1);
    if (cleared + 1 < rules.target) {
      setPattern([...pattern, randomInt(0, 3)]);
      replay();
    }
  };

  useKeyDown((event) => {
    if (['1', '2', '3', '4'].includes(event.key)) press(Number(event.key) - 1);
  }, active);

  const shownPad = phase.showing && phase.lit ? pattern[phase.step] : pressed.pad;

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Level {Math.min(cleared + 1, rules.target)}/{rules.target} · Lives {lives}</p>
      <p aria-live="polite">{phase.showing ? 'Watch…' : `Your turn: ${entered}/${pattern.length}`}</p>
      <div className={styles.pads}>
        {PADS.map((pad, i) => (
          <button
            key={pad.name} type="button" aria-label={`${pad.name} pad (key ${i + 1})`}
            className={shownPad === i ? styles.lit : ''} style={{ '--pad': pad.color }}
            disabled={phase.showing} onClick={() => press(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
