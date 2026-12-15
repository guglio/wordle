# Wordle Clone

Live Demo: https://wordle.guglielmo-turco.com

A simple Wordle clone built with **React**, **TypeScript**, and **Vite**.

## Features

- **Daily word:** everyone gets the same puzzle each day (it changes at local
  midnight). Progress is saved in the browser, so a reload neither loses nor
  replays the game, and the result shows a countdown to the next word.
- **Practice mode:** unlimited games with random words.
- Answers come from a curated list of common words; guesses are checked
  against a ~12.6k-word dictionary ("Not in word list").
- Green/yellow/grey feedback with correct handling of duplicate letters.
- Physical keyboard and an on-screen keyboard that colours used letters,
  so the game works on phones and tablets.
- Result dialog with the answer, a shareable emoji grid (copied to the
  clipboard) and "Play Again"; after closing it, "See result" / "New game"
  stay available under the board.
- Accessible: labelled tiles and rows, keyboard-navigable dialog (Escape,
  focus trap), a persisted colour-blind mode and reduced-motion support.

## Getting Started

### Prerequisites

- Node.js 22.12 or newer, and npm.

### Installation

```bash
git clone https://github.com/guglio/wordle.git
cd wordle
npm ci
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

To test with a known answer, add `?word=` to the URL, e.g.
`http://localhost:5173/?word=crane`: the app opens a practice game with that
word. This only works in development.

To replay today's daily puzzle, clear the `wordle.daily` key from local
storage (DevTools → Application → Local Storage).

### Scripts

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm run dev`        | Start the dev server                           |
| `npm run build`      | Type-check (app + tests) and build to `dist/`  |
| `npm run preview`    | Serve the production build locally             |
| `npm run typecheck`  | Type-check only                                |
| `npm run lint`       | Run ESLint                                     |
| `npm test`           | Run the test suite once                        |
| `npm run test:watch` | Run tests in watch mode                        |

## Project Structure

```
src/
 ├─ Components/     # GuessRow, Keyboard, Modal, Toast (each with its CSS)
 ├─ data/           # Answer list and allowed-guess dictionary
 ├─ game/           # Pure game logic: scoring, reducer, types
 ├─ hooks/          # useWordleGame, usePersistentState
 ├─ __tests__/      # Vitest + Testing Library tests
 ├─ App.tsx         # Root component
 └─ main.tsx        # Entry point
```

## How It Works

1. `src/game/reducer.ts` holds the game state: the solution, submitted
   guesses, the current draft and whether the game is won or lost. It is a
   plain reducer, so it can be tested without React.
2. `useWordleGame` wires the reducer to React. It listens for `keydown` on
   `window` and exposes `onKey`, which the on-screen keyboard also uses.
3. On **Enter** the draft is checked (length, dictionary) and scored with the
   classic two-pass algorithm in `src/game/logic.ts`: exact matches first,
   then misplaced letters, each solution letter used at most once.
4. The UI renders six rows derived from the submitted guesses and the draft,
   and colours the keyboard with the best status seen for each letter.
5. When the game ends, a dialog shows the result and the share text.
6. Daily puzzles (`src/game/daily.ts`) are numbered by local calendar day
   (#1 = 15 Dec 2026). The answer list is shuffled once with a fixed seed and
   puzzle *n* uses the *n*-th word, so everyone gets the same word. Editing
   `src/data/answers.ts` reorders the schedule, so prefer appending words and
   update the pinned words in `daily.test.ts` if the order changes on purpose.
   The day's guesses are saved under `wordle.daily` and replayed on load.

## CI/CD

GitHub Actions lints, tests and builds every push and pull request to
`main`. Pushes to `main` then deploy `dist/` over FTP from a separate
`deploy` job that runs in the `production` environment.

## Credits

The allowed-guess dictionary comes from the
[`word-list`](https://github.com/sindresorhus/word-list) package
(MIT, © Sindre Sorhus).

## Contributing

Feel free to open issues or submit pull requests. Please follow the existing
code style and add tests for new logic.

## License

This project is open source and available under the [MIT License](LICENSE).
