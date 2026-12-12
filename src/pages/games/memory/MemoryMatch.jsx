import { useEffect, useState } from 'react';
import Icon from '../../../components/common/Icon.jsx';
import { useDelay } from '../../../hooks/useDelay.js';
import { shuffle } from '../../../utils/random.js';
import { isIntBetween, isList } from '../../../utils/validate.js';
import styles from '../../../styles/boards.module.css';

const SYMBOLS = ['Anchor', 'Bell', 'Cloud', 'Gem', 'Leaf', 'Music', 'Rocket', 'Snowflake', 'Sun', 'Moon', 'Heart', 'Star'];
const PAIRS = { easy: 6, medium: 8, hard: 12 };
const MOVE_LIMIT = { easy: 18, medium: 22, hard: 32 };

function initial({ saved, difficulty }) {
  const total = PAIRS[difficulty] * 2;
  const usable =
    saved && isList(saved.cards, total, (v) => SYMBOLS.includes(v)) &&
    Array.isArray(saved.matched) && saved.matched.every((i) => isIntBetween(i, 0, total - 1)) &&
    isIntBetween(saved.moves, 0, MOVE_LIMIT[difficulty] - 1) && Number.isFinite(saved.score);
  if (usable) {
    return { ...saved, open: [] };
  }
  const symbols = shuffle(SYMBOLS).slice(0, PAIRS[difficulty]);
  return { cards: shuffle([...symbols, ...symbols]), matched: [], open: [], moves: 0, score: 0 };
}

export default function MemoryMatch({ difficulty, saved, active, elapsed, sound, onScore, onProgress, onFinish, onSave }) {
  const [state, setState] = useState(() => initial({ saved, difficulty }));
  const { cards, matched, open, moves, score } = state;
  const limit = MOVE_LIMIT[difficulty];
  const found = matched.length / 2;
  const pairs = PAIRS[difficulty];
  const mismatch = open.length === 2;

  // Leave a wrong pair visible briefly, then turn it back.
  useDelay(() => setState((s) => ({ ...s, open: [] })), mismatch && active ? 800 : null);

  useEffect(() => {
    onSave({ cards, matched, moves, score });
  }, [cards, matched, moves, score, elapsed, onSave]);

  useEffect(() => {
    onScore(score);
    onProgress(found / pairs);
    if (found === pairs) {
      onFinish({ outcome: 'won', score: score + (limit - moves) * 20, message: `All pairs in ${moves} moves.` });
    } else if (moves >= limit) {
      onFinish({ outcome: 'lost', score, message: 'Out of moves.' });
    }
  }, [score, found, pairs, moves, limit, onScore, onProgress, onFinish]);

  const flip = (index) => {
    if (mismatch || open.includes(index) || matched.includes(index)) return;
    if (!open.length) {
      sound.play('click');
      setState({ ...state, open: [index] });
      return;
    }
    const isMatch = cards[open[0]] === cards[index];
    sound.play(isMatch ? 'correct' : 'wrong');
    setState({
      ...state,
      moves: moves + 1,
      open: isMatch ? [] : [open[0], index],
      matched: isMatch ? [...matched, open[0], index] : matched,
      score: isMatch ? score + 100 : score,
    });
  };

  return (
    <div className={styles.stack}>
      <p className={styles.status}>Moves {moves}/{limit} · Pairs {found}/{pairs}</p>
      <div className={cards.length > 16 ? `${styles.cards} ${styles.manyCards}` : styles.cards}>
        {cards.map((symbol, i) => {
          const up = open.includes(i) || matched.includes(i);
          return (
            <button
              key={i} type="button" onClick={() => flip(i)}
              className={[styles.card, up ? styles.up : '', matched.includes(i) ? styles.matched : ''].join(' ')}
              aria-label={up ? symbol : `Hidden card ${i + 1}`}
            >
              <span className={styles.cardInner}>
                <span className={styles.cardBack}>?</span>
                <span className={styles.cardFace}><Icon name={symbol} size={30} /></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
