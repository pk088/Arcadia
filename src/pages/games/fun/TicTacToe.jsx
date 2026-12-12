import { useEffect, useState } from 'react';
import { useDelay } from '../../../hooks/useDelay.js';
import { chooseMove, findWinner } from '../../../utils/ticTacToe.js';
import styles from '../../../styles/boards.module.css';

const ROUNDS = 5;
const NEEDED = 3;
const empty = () => Array(9).fill(null);

export default function TicTacToe({ difficulty, active, sound, onScore, onProgress, onFinish }) {
  const [match, setMatch] = useState({ board: empty(), turn: 'X', wins: 0, losses: 0, draws: 0, round: 1 });
  const { board, turn, wins, losses, draws, round } = match;
  const result = findWinner(board);
  const played = wins + losses + draws;
  const matchOver = wins === NEEDED || losses === NEEDED || played === ROUNDS;
  const score = wins * 100 + draws * 30;

  const place = (index, mark) => {
    const next = board.map((cell, i) => (i === index ? mark : cell));
    const outcome = findWinner(next);
    if (outcome) sound.play(outcome.mark === 'X' ? 'correct' : outcome.mark === 'O' ? 'wrong' : 'complete');
    else sound.play('click');
    setMatch({
      ...match,
      board: next,
      turn: mark === 'X' ? 'O' : 'X',
      wins: wins + (outcome?.mark === 'X' ? 1 : 0),
      losses: losses + (outcome?.mark === 'O' ? 1 : 0),
      draws: draws + (outcome?.mark === 'draw' ? 1 : 0),
    });
  };

  useDelay(() => place(chooseMove(board, difficulty), 'O'), active && turn === 'O' && !result ? 500 : null);

  useEffect(() => {
    onScore(score);
    onProgress(matchOver ? 1 : played / ROUNDS);
    if (!matchOver) return;
    const outcome = wins > losses ? 'won' : wins < losses ? 'lost' : 'draw';
    onFinish({ outcome, score, message: `Match: ${wins} won, ${losses} lost, ${draws} drawn.` });
  }, [score, played, matchOver, wins, losses, draws, onScore, onProgress, onFinish]);

  const nextRound = () => {
    sound.play('click');
    // Players alternate who opens.
    setMatch({ ...match, board: empty(), round: round + 1, turn: round % 2 ? 'O' : 'X' });
  };

  const status = result
    ? { X: 'You take the round!', O: 'Computer takes the round.', draw: 'Round drawn.' }[result.mark]
    : turn === 'X' ? 'Your turn (X)' : 'Computer is thinking…';

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Round {round}/{ROUNDS} · You {wins} — {losses} CPU · Draws {draws}</p>
      <p aria-live="polite">{status}</p>
      <div className={styles.ttt}>
        {board.map((cell, i) => (
          <button
            key={i} type="button" aria-label={`Square ${i + 1}: ${cell ?? 'empty'}`}
            className={[cell === 'O' ? styles.o : '', result?.line.includes(i) ? styles.winLine : ''].join(' ')}
            disabled={Boolean(cell) || turn !== 'X' || Boolean(result)}
            onClick={() => place(i, 'X')}
          >
            {cell}
          </button>
        ))}
      </div>
      {result && !matchOver && <button type="button" className="btn btn-primary" onClick={nextRound}>Next round</button>}
    </div>
  );
}
