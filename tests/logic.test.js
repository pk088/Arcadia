import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLUES, countSolutions, generateSudoku, isValid } from '../src/utils/sudoku.js';
import { isSolved, shuffledBoard, slide, solvedBoard } from '../src/utils/slidingPuzzle.js';
import { chooseMove, findWinner } from '../src/utils/ticTacToe.js';
import { judge } from '../src/utils/rps.js';
import { createQuestion } from '../src/utils/math.js';
import { activeStreak } from '../src/utils/dates.js';
import { dailyChallenge } from '../src/utils/daily.js';
import { initialPlayer, playerReducer, sanitizePlayer } from '../src/reducers/playerReducer.js';
import { loadState } from '../src/services/storage.js';
import { WORDS } from '../src/data/words.js';

test('sudoku puzzles are valid and have one solution', () => {
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const { puzzle, solution } = generateSudoku(difficulty);
    assert.equal(countSolutions([...puzzle]), 1);
    assert.ok(puzzle.filter(Boolean).length >= CLUES[difficulty]);
    solution.forEach((value, i) => {
      const grid = [...solution];
      grid[i] = 0;
      assert.ok(isValid(grid, i, value));
      if (puzzle[i]) assert.equal(puzzle[i], value);
    });
  }
});

// A sliding puzzle is solvable iff its permutation parity matches the blank's distance.
function solvable(board, size) {
  const tiles = board.filter(Boolean);
  let inversions = 0;
  tiles.forEach((a, i) => tiles.slice(i + 1).forEach((b) => { if (a > b) inversions += 1; }));
  if (size % 2) return inversions % 2 === 0;
  const rowFromBottom = size - Math.floor(board.indexOf(0) / size);
  return (inversions + rowFromBottom) % 2 === 1;
}

test('shuffled sliding boards are unsolved but solvable', () => {
  for (const size of [3, 4, 5]) {
    for (let i = 0; i < 100; i += 1) {
      const board = shuffledBoard(size);
      assert.equal(isSolved(board), false);
      assert.ok(solvable(board, size));
    }
    assert.ok(isSolved(solvedBoard(size)));
  }
  assert.equal(slide(solvedBoard(3), 0, 3), null);
});

test('hard tic tac toe never loses against any sequence of moves', () => {
  const explore = (board) => {
    board.forEach((cell, i) => {
      if (cell) return;
      const next = [...board];
      next[i] = 'X';
      const result = findWinner(next);
      assert.notEqual(result?.mark, 'X');
      if (result) return;
      next[chooseMove(next, 'hard')] = 'O';
      if (!findWinner(next)) explore(next);
    });
  };
  explore(Array(9).fill(null));
});

test('rock paper scissors rules', () => {
  assert.equal(judge('rock', 'scissors'), 'win');
  assert.equal(judge('rock', 'paper'), 'lose');
  assert.equal(judge('paper', 'paper'), 'draw');
});

test('math questions are correct integers', () => {
  for (let i = 0; i < 600; i += 1) {
    const { text, answer } = createQuestion(['easy', 'medium', 'hard'][i % 3]);
    const expected = Function(`return ${text.replace('×', '*').replace('÷', '/')}`)();
    assert.equal(answer, expected);
    assert.ok(Number.isInteger(answer) && answer >= 0);
  }
});

test('word lists have no duplicates', () => {
  const all = Object.values(WORDS).flat().map(([word]) => word);
  assert.equal(new Set(all).size, all.length);
});

const run = (overrides) => ({
  id: 'a', gameId: 'sudoku', score: 100, seconds: 30, outcome: 'won', difficulty: 'easy',
  at: new Date(2026, 0, 1, 12).getTime(), ...overrides,
});

test('recording runs updates totals, bests, streaks and achievements', () => {
  let state = playerReducer(initialPlayer, { type: 'record', run: run() });
  state = playerReducer(state, { type: 'record', run: run({ id: 'b', score: 50, at: new Date(2026, 0, 2, 12).getTime() }) });
  assert.equal(state.totals.played, 2);
  assert.equal(state.best.sudoku, 100);
  assert.equal(state.streak.current, 2);
  assert.ok(state.achievements['first-win']);
  assert.equal(activeStreak(state.streak, '2026-01-03'), 2);
  assert.equal(activeStreak(state.streak, '2026-01-09'), 0);
  assert.deepEqual(sanitizePlayer(JSON.parse(JSON.stringify(state))), state);
});

test('daily challenge counts once per day', () => {
  const { day, gameId, difficulty } = dailyChallenge('2026-01-01');
  let state = playerReducer(initialPlayer, { type: 'record', run: run({ gameId, difficulty }) });
  state = playerReducer(state, { type: 'record', run: run({ id: 'b', gameId, difficulty }) });
  assert.equal(state.daily.completed, 1);
  assert.equal(state.daily.lastDay, day);
});

test('corrupted storage falls back safely', () => {
  globalThis.localStorage = { getItem: () => '{not json' };
  assert.deepEqual(loadState('player', sanitizePlayer), initialPlayer);
  const junk = sanitizePlayer({ history: [null, { gameId: 'x' }], favorites: 'no', totals: { played: -4 }, best: { sudoku: 'NaN' } });
  assert.deepEqual(junk.history, []);
  assert.deepEqual(junk.favorites, []);
  assert.equal(junk.totals.played, 0);
  assert.deepEqual(junk.best, {});
  delete globalThis.localStorage;
});
