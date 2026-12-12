import { useEffect, useState } from 'react';
import Icon from '../../../components/common/Icon.jsx';
import { useKeyDown } from '../../../hooks/useKeyDown.js';
import { computerMove, judge, MOVES } from '../../../utils/rps.js';
import styles from '../../../styles/boards.module.css';

const TARGET = { easy: 3, medium: 5, hard: 7 };
const ICONS = { rock: 'Mountain', paper: 'FileText', scissors: 'Scissors' };
const LABEL = { win: 'You win the round!', lose: 'Computer wins the round.', draw: 'It is a tie.' };

export default function RockPaperScissors({ difficulty, active, sound, onScore, onProgress, onFinish }) {
  const [rounds, setRounds] = useState([]);
  const target = TARGET[difficulty];
  const wins = rounds.filter((r) => r.result === 'win').length;
  const losses = rounds.filter((r) => r.result === 'lose').length;
  const last = rounds.at(-1);
  const over = wins >= target || losses >= target;
  const score = wins * 100;

  useEffect(() => {
    onScore(score);
    onProgress(Math.max(wins, losses) / target);
    if (over) onFinish({ outcome: wins > losses ? 'won' : 'lost', score, message: `Final: ${wins}–${losses}.` });
  }, [score, wins, losses, target, over, onScore, onProgress, onFinish]);

  const play = (move) => {
    if (!active || over) return;
    const cpu = computerMove(rounds.map((r) => r.move), difficulty);
    const result = judge(move, cpu);
    sound.play({ win: 'correct', lose: 'wrong', draw: 'click' }[result]);
    setRounds([...rounds, { move, cpu, result }]);
  };

  useKeyDown((event) => {
    const move = { r: 'rock', p: 'paper', s: 'scissors' }[event.key.toLowerCase()];
    if (move && !event.repeat) play(move);
  }, active);

  return (
    <div className={styles.stack}>
      <p className={styles.status}>First to {target} · You {wins} — {losses} CPU</p>
      <div className={styles.versus} key={rounds.length}>
        <div><Icon name={last ? ICONS[last.move] : 'User'} size={52} /><small>You</small></div>
        <strong>VS</strong>
        <div><Icon name={last ? ICONS[last.cpu] : 'Gamepad2'} size={52} /><small>Computer</small></div>
      </div>
      <p aria-live="polite">{last ? `${last.move} vs ${last.cpu}: ${LABEL[last.result]}` : 'Make your move.'}</p>
      <div className="row center">
        {MOVES.map((move) => (
          <button key={move} type="button" className={styles.choice} onClick={() => play(move)}>
            <Icon name={ICONS[move]} size={30} />
            <span>{move}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
