import { pick } from './random.js';

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function findWinner(board) {
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  if (line) return { mark: board[line[0]], line };
  return board.every(Boolean) ? { mark: 'draw', line: [] } : null;
}

const emptyCells = (board) => board.flatMap((cell, i) => (cell ? [] : [i]));

const place = (board, index, mark) => board.map((cell, i) => (i === index ? mark : cell));

const cache = new Map();

/** Negamax score for the player about to move. */
function evaluate(board, mark) {
  const key = board.map((c) => c || '-').join('') + mark;
  if (cache.has(key)) return cache.get(key);
  const result = findWinner(board);
  let score;
  if (result) {
    score = result.mark === 'draw' ? 0 : -(1 + emptyCells(board).length);
  } else {
    const other = mark === 'X' ? 'O' : 'X';
    score = Math.max(...emptyCells(board).map((i) => -evaluate(place(board, i, mark), other)));
  }
  cache.set(key, score);
  return score;
}

export function chooseMove(board, difficulty, mark = 'O') {
  const free = emptyCells(board);
  const other = mark === 'X' ? 'O' : 'X';
  if (difficulty === 'easy') return pick(free);
  if (difficulty === 'medium') {
    const completes = (m) => free.find((i) => findWinner(place(board, i, m))?.mark === m);
    return completes(mark) ?? completes(other) ?? (free.includes(4) ? 4 : pick(free));
  }
  const scored = free.map((i) => ({ i, score: -evaluate(place(board, i, mark), other) }));
  const best = Math.max(...scored.map((s) => s.score));
  return pick(scored.filter((s) => s.score === best)).i;
}
