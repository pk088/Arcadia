import { useEffect, useState } from 'react';
import { useDelay } from '../../../hooks/useDelay.js';
import { randomInt } from '../../../utils/random.js';
import styles from '../../../styles/boards.module.css';

const RULES = {
  easy: { start: 3, rounds: 5, show: 900, lives: 3 },
  medium: { start: 4, rounds: 6, show: 750, lives: 2 },
  hard: { start: 5, rounds: 7, show: 550, lives: 2 },
};

const createSequence = (length) => Array.from({ length }, () => randomInt(0, 9)).join('');

export default function SequenceRecall({ difficulty, active, sound, onScore, onProgress, onFinish }) {
  const rules = RULES[difficulty];
  const [game, setGame] = useState(() => ({
    round: 0, lives: rules.lives, score: 0, sequence: createSequence(rules.start), attempt: 0,
  }));
  const [step, setStep] = useState(-1); // index being shown; sequence.length = typing
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('Watch carefully…');
  const [blank, setBlank] = useState(true);
  const { round, lives, score, sequence, attempt } = game;
  const showing = step < sequence.length;
  const over = round >= rules.rounds || lives <= 0;

  // Alternate digit / gap so repeated digits are distinguishable.
  const delay = !active || !showing || over ? null : step < 0 ? 700 : blank ? 200 : rules.show;
  useDelay(
    () => {
      if (blank) {
        const next = step + 1;
        setStep(next);
        if (next < sequence.length) {
          setBlank(false);
          sound.tone(300 + Number(sequence[next]) * 40, 0.2);
        } else setFeedback('Your turn.');
      } else setBlank(true);
    },
    delay,
    `${attempt}-${step}-${blank}`,
  );

  useEffect(() => {
    onScore(score);
    onProgress(round / rules.rounds);
    if (round >= rules.rounds) onFinish({ outcome: 'won', score, message: `You recalled ${sequence.length} digits.` });
    else if (lives <= 0) onFinish({ outcome: 'lost', score, message: `The last sequence was ${sequence}.` });
  }, [score, round, lives, sequence, rules.rounds, onScore, onProgress, onFinish]);

  const submit = (event) => {
    event.preventDefault();
    if (!active || showing || over) return;
    if (!/^\d+$/.test(input)) {
      setFeedback('Type digits only.');
      return;
    }
    const right = input === sequence;
    sound.play(right ? 'correct' : 'wrong');
    const nextRound = right ? round + 1 : round;
    const nextLives = right ? lives : lives - 1;
    const finished = nextRound >= rules.rounds || nextLives <= 0;
    setGame({
      round: nextRound,
      lives: nextLives,
      score: right ? score + sequence.length * 20 : score,
      sequence: finished ? sequence : createSequence(rules.start + nextRound),
      attempt: attempt + 1,
    });
    setFeedback(right ? 'Correct! Next one…' : `It was ${sequence}. Here is a new one.`);
    setInput('');
    if (!finished) {
      setStep(-1);
      setBlank(true);
    }
  };

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Round {Math.min(round + 1, rules.rounds)}/{rules.rounds} · Lives {lives} · {sequence.length} digits</p>
      <div className={styles.display} aria-live="assertive">{showing && !blank ? sequence[step] : showing ? '' : '?'}</div>
      <form onSubmit={submit} className="row center" noValidate>
        <input
          key={showing ? 'wait' : 'type'} className="input" inputMode="numeric" autoComplete="off" aria-label="Sequence"
          autoFocus={!showing} disabled={showing} value={input} maxLength={sequence.length}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))}
        />
        <button type="submit" className="btn btn-primary" disabled={showing}>Submit</button>
      </form>
      <p>{feedback}</p>
    </div>
  );
}
