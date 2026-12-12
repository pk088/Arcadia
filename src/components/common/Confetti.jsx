import { useMemo } from 'react';
import { randomInt } from '../../utils/random.js';

const COLORS = ['#7c5cff', '#00d4c8', '#ff5c9a', '#ffb020', '#2fd67b'];

export default function Confetti({ pieces = 70 }) {
  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: `${randomInt(0, 100)}%`,
        background: COLORS[i % COLORS.length],
        animationDelay: `${randomInt(0, 600)}ms`,
        animationDuration: `${randomInt(1800, 3200)}ms`,
      })),
    [pieces],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {items.map((style, i) => <i key={i} style={style} />)}
    </div>
  );
}
