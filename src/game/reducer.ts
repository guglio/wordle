import { isAllowedWord } from '../data/words';
import { MAX_GUESSES, WORD_LENGTH, scoreGuess } from './logic';
import type { BoardRow } from './types';

export type GameStatus = 'playing' | 'won' | 'lost';

export interface Notice {
  text: string;
}

export interface GameState {
  solution: string;
  /** Submitted (scored) rows, oldest first. */
  guesses: BoardRow[];
  /** Letters typed in the current row. */
  draft: string;
  status: GameStatus;
  /** Short-lived message for the player, e.g. "Not in word list". */
  notice: Notice | null;
}

export type GameAction =
  | { type: 'ADD_LETTER'; letter: string }
  | { type: 'REMOVE_LETTER' }
  | { type: 'SUBMIT' }
  | { type: 'RESET'; solution: string }
  | { type: 'SHOW_NOTICE'; text: string }
  | { type: 'CLEAR_NOTICE' };

export const createGame = (solution: string): GameState => ({
  solution,
  guesses: [],
  draft: '',
  status: 'playing',
  notice: null,
});

const withNotice = (state: GameState, text: string): GameState => ({
  ...state,
  notice: { text },
});

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'ADD_LETTER':
      if (state.status !== 'playing' || state.draft.length >= WORD_LENGTH) {
        return state;
      }
      return { ...state, draft: state.draft + action.letter.toUpperCase() };

    case 'REMOVE_LETTER':
      if (state.status !== 'playing' || state.draft === '') return state;
      return { ...state, draft: state.draft.slice(0, -1) };

    case 'SUBMIT': {
      if (state.status !== 'playing') return state;
      if (state.draft.length !== WORD_LENGTH) {
        return withNotice(state, 'Not enough letters');
      }
      if (!isAllowedWord(state.draft)) {
        return withNotice(state, 'Not in word list');
      }
      const guesses = [...state.guesses, scoreGuess(state.draft, state.solution)];
      const won = state.draft === state.solution;
      const lost = !won && guesses.length >= MAX_GUESSES;
      return {
        ...state,
        guesses,
        draft: '',
        status: won ? 'won' : lost ? 'lost' : 'playing',
        notice: null,
      };
    }

    case 'RESET':
      return createGame(action.solution);

    case 'SHOW_NOTICE':
      return withNotice(state, action.text);

    case 'CLEAR_NOTICE':
      return { ...state, notice: null };
  }
};

/**
 * Rebuilds a game from previously submitted words (e.g. a saved daily game)
 * by replaying them, so restored guesses are validated and scored exactly
 * like typed ones. Invalid words and words after the game ended are ignored.
 */
export const restoreGame = (solution: string, words: readonly string[]): GameState => {
  const state = words.reduce(
    (game, word) => gameReducer({ ...game, draft: word.toUpperCase() }, { type: 'SUBMIT' }),
    createGame(solution),
  );
  return { ...state, draft: '', notice: null };
};
