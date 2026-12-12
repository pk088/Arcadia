import { useEffect, useState } from 'react';
import { useKeyDown } from '../../../hooks/useKeyDown.js';
import { isSolved, shuffledBoard, slide } from '../../../utils/slidingPuzzle.js';
import { isIntBetween, isList } from '../../../utils/validate.js';
import styles from '../../../styles/boards.module.css';

const SIZE = { easy: 3, medium: 4, hard: 5 };
const MOVE_LIMIT = { easy: 150, medium: 400, hard: 1000 };
const BASE_SCORE = { easy: 500, medium: 1200, hard: 2500 };

function initial({ saved, difficulty }) {
  const size = SIZE[difficulty];
  const cells = size * size;
  const usable =
    saved && isList(saved.board, cells, (v) => isIntBetween(v, 0, cells - 1)) &&
    new Set(saved.board).size === cells && isIntBetween(saved.moves, 0, MOVE_LIMIT[difficulty] - 1);
  if (usable) return saved;
  return { board: shuffledBoard(size), moves: 0 };
}

export default function NumberPuzzle({ difficulty, saved, active, elapsed, sound, onScore, onProgress, onFinish, onSave }) {
  const [{ board, moves }, setState] = useState(() => initial({ saved, difficulty }));
  const size = SIZE[difficulty];
  const limit = MOVE_LIMIT[difficulty];
  const placed = board.filter((tile, i) => tile && tile === i + 1).length;
  const solved = isSolved(board);

  // Runs before the finish check. `elapsed` keeps a resumed game's play time true.
  useEffect(() => {
    onSave({ board, moves });
  }, [board, moves, elapsed, onSave]);

  useEffect(() => {
    onProgress(placed / (board.length - 1));
    if (solved) {
      const score = BASE_SCORE[difficulty] + (limit - moves) * 2;
      onScore(score);
      onFinish({ outcome: 'won', score, message: `Solved in ${moves} moves.` });
    } else if (moves >= limit) {
      onFinish({ outcome: 'lost', score: placed * 10, message: 'Out of moves.' });
    } else {
      onScore(placed * 10);
    }
  }, [board, moves, placed, solved, limit, difficulty, onProgress, onScore, onFinish]);

  const move = (index) => {
    const next = slide(board, index, size);
    if (!next) {
      sound.play('wrong');
      return;
    }
    sound.play(next[board.indexOf(0)] === board.indexOf(0) + 1 ? 'correct' : 'click');
    setState({ board: next, moves: moves + 1 });
  };

  useKeyDown((event) => {
    // The arrow is the direction a tile travels into the gap.
    const empty = board.indexOf(0);
    const targets = {
      ArrowUp: empty + size < board.length ? empty + size : null,
      ArrowDown: empty - size >= 0 ? empty - size : null,
      ArrowLeft: empty % size < size - 1 ? empty + 1 : null,
      ArrowRight: empty % size > 0 ? empty - 1 : null,
    };
    if (event.key in targets) {
      event.preventDefault();
      if (targets[event.key] !== null) move(targets[event.key]);
    }
  }, active);

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Moves {moves}/{limit}</p>
      <div className={styles.slider} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {board.map((tile, i) =>
          tile ? (
            <button key={tile} type="button" className={tile === i + 1 ? styles.home : ''} onClick={() => move(i)}>{tile}</button>
          ) : (
            <span key="gap" />
          ),
        )}
      </div>
    </div>
  );
}
