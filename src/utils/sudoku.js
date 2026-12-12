import { shuffle } from './random.js';

export const CLUES = { easy: 42, medium: 34, hard: 28 };

export function isValid(grid, index, value) {
  const row = Math.floor(index / 9);
  const col = index % 9;
  for (let i = 0; i < 9; i += 1) {
    if (grid[row * 9 + i] === value || grid[i * 9 + col] === value) return false;
  }
  const boxRow = row - (row % 3);
  const boxCol = col - (col % 3);
  for (let r = boxRow; r < boxRow + 3; r += 1) {
    for (let c = boxCol; c < boxCol + 3; c += 1) {
      if (grid[r * 9 + c] === value) return false;
    }
  }
  return true;
}

/** Picks the empty cell with the fewest candidates, which keeps backtracking fast. */
function nextCell(grid) {
  let best = null;
  for (let i = 0; i < 81; i += 1) {
    if (grid[i]) continue;
    const options = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => isValid(grid, i, v));
    if (!best || options.length < best.options.length) best = { index: i, options };
    if (options.length <= 1) break;
  }
  return best;
}

function fill(grid) {
  const cell = nextCell(grid);
  if (!cell) return true;
  for (const value of shuffle(cell.options)) {
    grid[cell.index] = value;
    if (fill(grid)) return true;
  }
  grid[cell.index] = 0;
  return false;
}

export function countSolutions(grid, limit = 2) {
  const cell = nextCell(grid);
  if (!cell) return 1;
  let total = 0;
  for (const value of cell.options) {
    grid[cell.index] = value;
    total += countSolutions(grid, limit - total);
    if (total >= limit) break;
  }
  grid[cell.index] = 0;
  return total;
}

/** Returns a puzzle with exactly one solution. */
export function generateSudoku(difficulty = 'easy') {
  const solution = Array(81).fill(0);
  fill(solution);
  const puzzle = [...solution];
  let clues = 81;
  for (const index of shuffle([...Array(81).keys()])) {
    if (clues <= CLUES[difficulty]) break;
    const backup = puzzle[index];
    puzzle[index] = 0;
    if (countSolutions([...puzzle]) === 1) clues -= 1;
    else puzzle[index] = backup;
  }
  return { puzzle, solution };
}
