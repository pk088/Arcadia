import { lazy } from 'react';
import { useParams } from 'react-router-dom';
import GameShell from '../components/games/GameShell.jsx';
import { getGame } from '../data/games.js';
import NotFound from './NotFound.jsx';

// Each game is its own chunk, downloaded only when played.
const BOARDS = {
  'sudoku': lazy(() => import('./games/brain/Sudoku.jsx')),
  'number-puzzle': lazy(() => import('./games/brain/NumberPuzzle.jsx')),
  'math-master': lazy(() => import('./games/brain/MathMaster.jsx')),
  'word-scramble': lazy(() => import('./games/brain/WordScramble.jsx')),
  'memory-match': lazy(() => import('./games/memory/MemoryMatch.jsx')),
  'sequence-recall': lazy(() => import('./games/memory/SequenceRecall.jsx')),
  'color-pattern': lazy(() => import('./games/memory/ColorPattern.jsx')),
  'tic-tac-toe': lazy(() => import('./games/fun/TicTacToe.jsx')),
  'rock-paper-scissors': lazy(() => import('./games/fun/RockPaperScissors.jsx')),
  'reaction-speed': lazy(() => import('./games/fun/ReactionSpeed.jsx')),
};

export default function GamePage() {
  const { gameId } = useParams();
  const game = getGame(gameId);
  if (!game) return <NotFound message={`There is no game called “${gameId}”.`} />;
  return <GameShell key={game.id} game={game} Board={BOARDS[game.id]} />;
}
