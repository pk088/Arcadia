import { useEffect, useState } from 'react';
import { createQuestion } from '../../../utils/math.js';
import { formatTime } from '../../../utils/format.js';
import styles from '../../../styles/boards.module.css';

const TIME_LIMIT = 60;
const TARGET = { easy: 15, medium: 12, hard: 10 };
const POINTS = { easy: 10, medium: 20, hard: 30 };

export default function MathMaster({ difficulty, active, elapsed, sound, onScore, onProgress, onFinish }) {
  const [question, setQuestion] = useState(() => createQuestion(difficulty));
  const [stats, setStats] = useState({ score: 0, correct: 0, streak: 0, lives: 3 });
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const { score, correct, streak, lives } = stats;
  const target = TARGET[difficulty];
  const remaining = Math.max(0, TIME_LIMIT - elapsed);

  useEffect(() => {
    onScore(score);
    onProgress(correct / target);
  }, [score, correct, target, onScore, onProgress]);

  useEffect(() => {
    if (remaining > 0 && lives > 0) return;
    const won = correct >= target;
    onFinish({ outcome: won ? 'won' : 'lost', score, message: `${correct} correct. Target was ${target}.` });
  }, [remaining, lives, correct, target, score, onFinish]);

  const submit = (event) => {
    event.preventDefault();
    if (!active) return;
    if (!/^-?\d+$/.test(input.trim())) {
      setFeedback('Enter a whole number.');
      return;
    }
    const right = Number(input) === question.answer;
    sound.play(right ? 'correct' : 'wrong');
    setFeedback(right ? 'Correct!' : `${question.text} = ${question.answer}`);
    setStats(
      right
        ? { score: score + POINTS[difficulty] + streak * 2, correct: correct + 1, streak: streak + 1, lives }
        : { score, correct, streak: 0, lives: lives - 1 },
    );
    setQuestion(createQuestion(difficulty));
    setInput('');
  };

  return (
    <div className={styles.stack}>
      <p className={styles.status}>
        Time {formatTime(remaining)} · Lives {lives} · Streak {streak} · Solved {correct}/{target}
      </p>
      <p key={question.text + correct + lives} className={styles.prompt}>{question.text} = ?</p>
      <form onSubmit={submit} className="row center" noValidate>
        <input
          className="input" inputMode="numeric" autoComplete="off" autoFocus aria-label="Your answer"
          value={input} maxLength={6} onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Submit</button>
      </form>
      <p aria-live="polite">{feedback}</p>
    </div>
  );
}
