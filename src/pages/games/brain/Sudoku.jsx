import { useEffect, useReducer } from 'react';
import Icon from '../../../components/common/Icon.jsx';
import { useKeyDown } from '../../../hooks/useKeyDown.js';
import { generateSudoku } from '../../../utils/sudoku.js';
import { isIntBetween, isList } from '../../../utils/validate.js';
import styles from '../../../styles/boards.module.css';

const MISTAKE_LIMIT = { easy: 5, medium: 4, hard: 3 };
const HINTS = { easy: 3, medium: 2, hard: 1 };
const BASE_SCORE = { easy: 600, medium: 1000, hard: 1600 };

const isSavedBoard = (saved) =>
  Boolean(saved) &&
  isList(saved.puzzle, 81, (v) => isIntBetween(v, 0, 9)) &&
  isList(saved.solution, 81, (v) => isIntBetween(v, 1, 9)) &&
  isList(saved.values, 81, (v) => isIntBetween(v, 0, 9)) &&
  isList(saved.notes, 81, (v) => typeof v === 'string') &&
  isIntBetween(saved.mistakes, 0, 9) && isIntBetween(saved.hints, 0, 9) && isIntBetween(saved.selected, 0, 80);

function createBoard({ saved, difficulty }) {
  if (isSavedBoard(saved)) return saved;
  const { puzzle, solution } = generateSudoku(difficulty);
  return {
    puzzle, solution, values: [...puzzle], notes: Array(81).fill(''),
    mistakes: 0, hints: HINTS[difficulty], selected: puzzle.indexOf(0), noteMode: false, wrong: null,
  };
}

function reducer(state, action) {
  const { selected, values, puzzle, solution } = state;
  const locked = values[selected] === solution[selected];
  switch (action.type) {
    case 'select':
      return { ...state, selected: action.index };
    case 'toggleNotes':
      return { ...state, noteMode: !state.noteMode };
    case 'erase': {
      if (puzzle[selected] || locked) return state;
      return {
        ...state, wrong: null,
        values: values.map((v, i) => (i === selected ? 0 : v)),
        notes: state.notes.map((n, i) => (i === selected ? '' : n)),
      };
    }
    case 'enter': {
      if (locked) return state;
      const digit = String(action.value);
      if (state.noteMode) {
        if (values[selected]) return state;
        const current = state.notes[selected];
        const next = current.includes(digit) ? current.replace(digit, '') : [...current, digit].sort().join('');
        return { ...state, notes: state.notes.map((n, i) => (i === selected ? next : n)) };
      }
      const correct = solution[selected] === action.value;
      return {
        ...state,
        values: values.map((v, i) => (i === selected ? action.value : v)),
        notes: state.notes.map((n, i) => (i === selected ? '' : n)),
        mistakes: state.mistakes + (correct ? 0 : 1),
        wrong: correct ? null : selected,
      };
    }
    case 'hint': {
      if (!state.hints) return state;
      const target = locked ? values.findIndex((v, i) => v !== solution[i]) : selected;
      if (target < 0) return state;
      return {
        ...state, hints: state.hints - 1, selected: target, wrong: null,
        values: values.map((v, i) => (i === target ? solution[i] : v)),
      };
    }
    default:
      return state;
  }
}

export default function Sudoku({ difficulty, saved, active, elapsed, sound, onScore, onProgress, onFinish, onSave }) {
  const [state, dispatch] = useReducer(reducer, { saved, difficulty }, createBoard);
  const { values, solution, puzzle, selected, notes, mistakes, hints, noteMode } = state;
  const limit = MISTAKE_LIMIT[difficulty];

  const correct = values.filter((v, i) => !puzzle[i] && v === solution[i]).length;
  const blanks = puzzle.filter((v) => !v).length;
  const score = Math.max(0, correct * 10 - mistakes * 20);

  useEffect(() => {
    onSave({ ...state, score });
  }, [state, score, elapsed, onSave]);

  useEffect(() => {
    onScore(score);
    onProgress(correct / blanks);
  }, [score, correct, blanks, onScore, onProgress]);

  const solved = correct === blanks;
  const failed = mistakes >= limit;
  useEffect(() => {
    if (solved) {
      const bonus = Math.max(0, BASE_SCORE[difficulty] - elapsed);
      onFinish({ outcome: 'won', score: score + bonus, message: 'Grid complete!' });
    } else if (failed) {
      onFinish({ outcome: 'lost', score, message: `${limit} mistakes. Try a fresh grid.` });
    }
    // elapsed is read once at completion; onFinish ignores repeat calls.
  }, [solved, failed, difficulty, elapsed, score, limit, onFinish]);

  const enter = (value) => {
    if (values[selected] === solution[selected]) return;
    if (noteMode) sound.play('click');
    else sound.play(solution[selected] === value ? 'correct' : 'wrong');
    dispatch({ type: 'enter', value });
  };

  const act = (type) => {
    sound.play('click');
    dispatch({ type });
  };

  useKeyDown((event) => {
    const moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
    if (/^[1-9]$/.test(event.key)) enter(Number(event.key));
    else if (event.key === 'Backspace' || event.key === 'Delete') act('erase');
    else if (event.key.toLowerCase() === 'n') act('toggleNotes');
    else if (event.key in moves) {
      event.preventDefault();
      dispatch({ type: 'select', index: (selected + moves[event.key] + 81) % 81 });
    }
  }, active);

  const related = (i) =>
    Math.floor(i / 9) === Math.floor(selected / 9) || i % 9 === selected % 9 ||
    (Math.floor(i / 27) === Math.floor(selected / 27) && Math.floor((i % 9) / 3) === Math.floor((selected % 9) / 3));

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Mistakes {mistakes}/{limit}</p>
      <div className={styles.sudoku}>
        {values.map((value, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Row ${Math.floor(i / 9) + 1} column ${(i % 9) + 1}: ${value || 'empty'}`}
            className={[
              puzzle[i] ? styles.given : '',
              related(i) ? styles.related : '',
              value && value === values[selected] ? styles.same : '',
              value && value !== solution[i] ? styles.bad : '',
              i === selected ? styles.selected : '',
            ].join(' ')}
            onClick={() => dispatch({ type: 'select', index: i })}
          >
            {value || <span className={styles.notes}>{notes[i]}</span>}
          </button>
        ))}
      </div>
      <div className={styles.keypad}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} type="button" className="btn" disabled={values.filter((v, i) => v === n && solution[i] === n).length === 9} onClick={() => enter(n)}>{n}</button>
        ))}
      </div>
      <div className="row center">
        <button type="button" className="btn" onClick={() => act('erase')}><Icon name="Eraser" size={16} /> Erase</button>
        <button type="button" className={noteMode ? 'btn btn-primary' : 'btn'} aria-pressed={noteMode} onClick={() => act('toggleNotes')}><Icon name="Pencil" size={16} /> Notes</button>
        <button type="button" className="btn" disabled={!hints} onClick={() => act('hint')}><Icon name="Lightbulb" size={16} /> Hint ({hints})</button>
      </div>
    </div>
  );
}
