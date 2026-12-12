export const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const CATEGORIES = [
  { id: 'brain', name: 'Brain Games', tagline: 'Logic, numbers and words.', accent: '#7c5cff' },
  { id: 'memory', name: 'Memory Games', tagline: 'Watch, remember, repeat.', accent: '#00d4c8' },
  { id: 'fun', name: 'Fun Games', tagline: 'Quick rounds and reflexes.', accent: '#ff5c9a' },
];

/** `voice` is the game's unique sound signature. */
export const GAMES = [
  {
    id: 'sudoku', name: 'Sudoku Challenge', category: 'brain', icon: 'Grid3x3', accent: '#7c5cff', featured: true,
    voice: { root: 392, wave: 'sine', motif: [0, 4, 7], tempo: 1.1 },
    description: 'Fill the 9×9 grid so every row, column and box holds 1–9.',
    instructions: [
      'Select an empty cell, then press a number (keyboard or keypad).',
      'Arrow keys move the selection. Notes mode adds pencil marks.',
      'Win by completing the grid. Too many mistakes ends the game.',
    ],
  },
  {
    id: 'number-puzzle', name: 'Number Puzzle', category: 'brain', icon: 'Puzzle', accent: '#4f8cff',
    voice: { root: 330, wave: 'triangle', motif: [0, 3, 7], tempo: 0.9 },
    description: 'Slide the tiles back into numerical order.',
    instructions: [
      'Click a tile next to the gap to slide it, or use the arrow keys.',
      'Order the tiles left to right, top to bottom, with the gap last.',
      'Solve it before you run out of moves.',
    ],
  },
  {
    id: 'math-master', name: 'Math Master', category: 'brain', icon: 'Calculator', accent: '#ffb020', featured: true,
    voice: { root: 523, wave: 'square', motif: [0, 7, 12], tempo: 0.7 },
    description: 'Solve as many sums as you can before time runs out.',
    instructions: [
      'Type the answer and press Enter.',
      'You have 60 seconds and 3 lives.',
      'Reach the target number of correct answers to win. Streaks score more.',
    ],
  },
  {
    id: 'word-scramble', name: 'Word Scramble', category: 'brain', icon: 'Type', accent: '#2fd67b',
    voice: { root: 440, wave: 'triangle', motif: [0, 2, 4, 7], tempo: 1 },
    description: 'Unscramble the letters to find the hidden word.',
    instructions: [
      'Type the word the letters spell and press Enter.',
      'A wrong guess or a skip costs a life. Hints reduce your points.',
      'Get through every word before the clock or your lives run out.',
    ],
  },
  {
    id: 'memory-match', name: 'Memory Card Matching', category: 'memory', icon: 'Layers', accent: '#00d4c8', featured: true,
    voice: { root: 587, wave: 'sine', motif: [0, 5, 9], tempo: 1.15 },
    description: 'Flip cards and find every matching pair.',
    instructions: [
      'Flip two cards at a time.',
      'Matching pairs stay face up.',
      'Find all pairs within the move limit.',
    ],
  },
  {
    id: 'sequence-recall', name: 'Sequence Recall', category: 'memory', icon: 'ListOrdered', accent: '#38bdf8',
    voice: { root: 349, wave: 'sine', motif: [0, 2, 7], tempo: 0.95 },
    description: 'Memorise a growing string of digits and type it back.',
    instructions: [
      'Watch the digits appear one at a time.',
      'Type the whole sequence in order, then press Enter.',
      'Each success adds a digit. Clear every round to win.',
    ],
  },
  {
    id: 'color-pattern', name: 'Color Pattern Memory', category: 'memory', icon: 'Palette', accent: '#b66dff', featured: true,
    voice: { root: 262, wave: 'triangle', motif: [0, 4, 9], tempo: 1.3 },
    description: 'Repeat the pattern of lights and tones.',
    instructions: [
      'Watch the pads light up in order.',
      'Repeat the pattern by pressing the pads (or keys 1–4).',
      'The pattern grows each level. Reach the target level to win.',
    ],
  },
  {
    id: 'tic-tac-toe', name: 'Tic Tac Toe', category: 'fun', icon: 'Hash', accent: '#ff5c9a',
    voice: { root: 466, wave: 'square', motif: [0, 7, 5], tempo: 0.85 },
    description: 'Beat the computer over a five-round match.',
    instructions: [
      'You are X. Click a square to place your mark.',
      'First to 3 round wins, or the most wins after 5 rounds.',
      'On hard the computer plays perfectly.',
    ],
  },
  {
    id: 'rock-paper-scissors', name: 'Rock Paper Scissors', category: 'fun', icon: 'Hand', accent: '#ff7a45',
    voice: { root: 294, wave: 'sawtooth', motif: [0, 3, 5, 6], tempo: 1 },
    description: 'Outguess an opponent that learns your habits.',
    instructions: [
      'Pick a move, or press R, P or S.',
      'First to the target number of round wins takes the match.',
      'Higher difficulties study your past choices.',
    ],
  },
  {
    id: 'reaction-speed', name: 'Reaction Speed Challenge', category: 'fun', icon: 'Zap', accent: '#facc15',
    voice: { root: 659, wave: 'sawtooth', motif: [0, 12, 7], tempo: 0.6 },
    description: 'Hit the pad the instant it turns green.',
    instructions: [
      'Wait while the pad is red.',
      'Tap, click or press Space as soon as it turns green.',
      'Five rounds. Beat the target average to win; early taps count as 1000 ms.',
    ],
  },
];

export const getGame = (id) => GAMES.find((game) => game.id === id);
export const gamesByCategory = (category) => GAMES.filter((game) => game.category === category);
