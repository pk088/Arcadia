import { randomInt } from './random.js';

export const solvedBoard = (size) => [...Array(size * size).keys()].map((i) => (i + 1) % (size * size));

export const isSolved = (board) => board.every((tile, i) => tile === (i + 1) % board.length);

export function neighbours(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  return [
    row > 0 && index - size,
    row < size - 1 && index + size,
    col > 0 && index - 1,
    col < size - 1 && index + 1,
  ].filter((n) => n !== false);
}

/** Returns the new board, or null when the tile cannot move. */
export function slide(board, index, size) {
  const empty = board.indexOf(0);
  if (!neighbours(empty, size).includes(index)) return null;
  const next = [...board];
  [next[empty], next[index]] = [next[index], next[empty]];
  return next;
}

/** Shuffles with legal moves only, so every board is solvable. */
export function shuffledBoard(size) {
  let board = solvedBoard(size);
  let previous = -1;
  const moves = size * size * 12;
  for (let i = 0; i < moves || isSolved(board); i += 1) {
    const empty = board.indexOf(0);
    const options = neighbours(empty, size).filter((n) => n !== previous);
    board = slide(board, options[randomInt(0, options.length - 1)], size);
    previous = empty;
  }
  return board;
}
