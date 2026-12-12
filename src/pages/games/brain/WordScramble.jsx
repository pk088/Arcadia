import { useEffect, useState } from 'react';
import { WORDS } from '../../../data/words.js';
import { formatTime } from '../../../utils/format.js';
import { shuffle } from '../../../utils/random.js';
import styles from '../../../styles/boards.module.css';

const RULES = {
  easy: { words: 6, time: 120, points: 50 },
  medium: { words: 8, time: 150, points: 80 },
  hard: { words: 8, time: 180, points: 120 },
};

function scramble(word) {
  let result = word;
  while (result === word) result = shuffle([...word]).join('');
  return result;
}

const createRounds = (difficulty) =>
  shuffle(WORDS[difficulty])
    .slice(0, RULES[difficulty].words)
    .map(([word, hint]) => ({ word, hint, letters: scramble(word) }));

export default function WordScramble({ difficulty, active, elapsed, sound, onScore, onProgress, onFinish }) {
  const [rounds] = useState(() => createRounds(difficulty));
  const [state, setState] = useState({ index: 0, score: 0, lives: 3, hinted: false });
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const { index, score, lives, hinted } = state;
  const rules = RULES[difficulty];
  const remaining = Math.max(0, rules.time - elapsed);
  const round = rounds[index];

  useEffect(() => {
    onScore(score);
    onProgress(index / rounds.length);
  }, [score, index, rounds.length, onScore, onProgress]);

  useEffect(() => {
    if (index >= rounds.length && lives > 0) {
      onFinish({ outcome: 'won', score: score + remaining, message: 'You made it through every word!' });
    } else if (lives <= 0 || remaining === 0) {
      onFinish({ outcome: 'lost', score, message: `You solved up to word ${index} of ${rounds.length}.` });
    }
  }, [index, rounds.length, lives, remaining, score, onFinish]);

  if (!round) return <p className={styles.prompt}>All done!</p>;

  const advance = (changes) => {
    setState({ ...state, hinted: false, index: index + 1, ...changes });
    setInput('');
  };

  const submit = (event) => {
    event.preventDefault();
    if (!active) return;
    const guess = input.trim().toUpperCase();
    if (!/^[A-Z]+$/.test(guess) || guess.length !== round.word.length) {
      setFeedback(`Enter a ${round.word.length}-letter word.`);
      return;
    }
    if (guess === round.word) {
      sound.play('correct');
      setFeedback('Correct!');
      advance({ score: score + (hinted ? Math.round(rules.points / 2) : rules.points) });
    } else {
      sound.play('wrong');
      setFeedback('Not that one. Try again.');
      setState({ ...state, lives: lives - 1 });
    }
  };

  const skip = () => {
    sound.play('wrong');
    setFeedback(`The word was ${round.word}.`);
    // A skip costs a life and earns no points.
    advance({ lives: lives - 1 });
  };

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Time {formatTime(remaining)} · Lives {lives} · Word {index + 1}/{rounds.length}</p>
      <div className={styles.letters} aria-label={`Scrambled letters ${round.letters.split('').join(' ')}`}>
        {[...round.letters].map((letter, i) => <span key={`${index}-${i}`}>{letter}</span>)}
      </div>
      {hinted && <p>Hint: {round.hint}. Starts with “{round.word[0]}”.</p>}
      <form onSubmit={submit} className="row center" noValidate>
        <input
          className="input" autoComplete="off" autoCapitalize="characters" autoFocus aria-label="Your word"
          value={input} maxLength={round.word.length} onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Check</button>
      </form>
      <div className="row center">
        <button type="button" className="btn" disabled={hinted} onClick={() => { sound.play('click'); setState({ ...state, hinted: true }); }}>Hint</button>
        <button type="button" className="btn" onClick={skip}>Skip (−1 life)</button>
      </div>
      <p aria-live="polite">{feedback}</p>
    </div>
  );
}
