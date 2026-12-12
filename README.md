# Arcadia

Ten browser games (brain, memory and fun) built with React, Vite, React Router, CSS Modules and Lucide icons.

## Run it
Requires Node.js 20 or newer.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # production build in dist/
    npm run preview   # serve the build
    npm test          # game logic and storage tests

## Games
| Category | Game | Win condition |
|---|---|---|
| Brain | Sudoku Challenge | Complete the grid within the mistake limit |
| Brain | Number Puzzle | Order the tiles within the move limit |
| Brain | Math Master | Reach the target number of correct answers in 60 s |
| Brain | Word Scramble | Get through every word before time or lives run out |
| Memory | Memory Card Matching | Find all pairs within the move limit |
| Memory | Sequence Recall | Type back every round of digits |
| Memory | Color Pattern Memory | Repeat the pattern up to the target level |
| Fun | Tic Tac Toe | Win more rounds than the computer (hard can only be drawn) |
| Fun | Rock Paper Scissors | Reach the target round wins first |
| Fun | Reaction Speed Challenge | Beat the target average reaction time |

## Structure

    src/
      components/  common, layout, dashboard, games (shared game shell)
      context/     settings, player, toasts
      data/        games, achievements, words
      hooks/       session, sound, delay, keyboard, count-up
      pages/       route pages; pages/games/{brain,memory,fun}
      reducers/    player and session state
      routes/      lazy route table
      services/    Web Audio effects, safe localStorage
      styles/      global.css, boards.module.css
      utils/       pure game logic and helpers
    tests/         node:test suite

## Adding a game
1. Add its entry to `src/data/games.js` (including its sound `voice`).
2. Create a board component. It receives `difficulty`, `active`, `elapsed`, `sound`, `saved`,
   `onScore`, `onProgress`, `onSave` and `onFinish`.
3. Register it in the `BOARDS` map in `src/pages/GamePage.jsx` and import its icon in `components/common/Icon.jsx`.

## Notes
- All data stays in this browser's localStorage. The leaderboard is local, not online.
- No accounts, so there are no protected routes.
- Saved games (resume) are available for Sudoku, Number Puzzle and Memory Card Matching.
- Deploying: serve `index.html` for unknown paths. `public/_redirects` covers Netlify.
