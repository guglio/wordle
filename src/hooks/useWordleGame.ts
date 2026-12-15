import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { ANSWERS } from '../data/words';
import {
  EMPTY_LETTER,
  MAX_GUESSES,
  WORD_LENGTH,
  emptyRow,
  getLetterStatuses,
  getShareString,
} from '../game/logic';
import { gameReducer, restoreGame } from '../game/reducer';
import type { BoardRow } from '../game/types';

const NOTICE_DURATION_MS = 1500;

export const pickSolution = (exclude?: string) => {
  const candidates = ANSWERS.filter((word) => word !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
};

interface UseWordleGameOptions {
  /** Words already submitted, e.g. from a saved daily game. */
  savedGuesses?: readonly string[];
  /** Daily puzzle number, shown in the share text. */
  puzzleNumber?: number;
}

/**
 * @param initialSolution Solution of the first game (the daily word, or a
 *   fixed word for testing). When omitted, a random answer is picked.
 */
export const useWordleGame = (
  initialSolution?: string,
  { savedGuesses = [], puzzleNumber }: UseWordleGameOptions = {},
) => {
  const [state, dispatch] = useReducer(gameReducer, undefined, () =>
    restoreGame(initialSolution ?? pickSolution(), savedGuesses),
  );
  const { solution, guesses, draft, status, notice } = state;
  const gameOver = status !== 'playing';
  const isWinner = status === 'won';

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(
      () => dispatch({ type: 'CLEAR_NOTICE' }),
      NOTICE_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [notice]);

  /**
   * Handles one key press: a single letter, 'Enter' or 'Backspace'.
   * Returns true when the key is one the game uses.
   */
  const onKey = useCallback((key: string): boolean => {
    if (key === 'Enter') {
      dispatch({ type: 'SUBMIT' });
    } else if (key === 'Backspace') {
      dispatch({ type: 'REMOVE_LETTER' });
    } else if (/^[a-zA-Z]$/.test(key)) {
      dispatch({ type: 'ADD_LETTER', letter: key });
    } else {
      return false;
    }
    return true;
  }, []);

  // Physical keyboard support. A window listener (instead of a hidden input)
  // keeps focus free for buttons and dialogs, and doesn't summon the mobile
  // soft keyboard: touch devices use the on-screen keyboard instead.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // Let a focused button handle its own activation keys.
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (onKey(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onKey]);

  /** All MAX_GUESSES rows: submitted guesses, the draft, then empty rows. */
  const rows = useMemo((): BoardRow[] => {
    const board = [...guesses];
    if (board.length < MAX_GUESSES) {
      const typed = draft
        .split('')
        .map((letter): BoardRow[number] => ({ letter, status: 'EMPTY' }));
      board.push([
        ...typed,
        ...Array(WORD_LENGTH - typed.length).fill(EMPTY_LETTER),
      ]);
    }
    while (board.length < MAX_GUESSES) board.push(emptyRow());
    return board;
  }, [guesses, draft]);

  const letterStatuses = useMemo(() => getLetterStatuses(guesses), [guesses]);

  const shareString = useMemo(
    () => (gameOver ? getShareString(guesses, isWinner, puzzleNumber) : undefined),
    [gameOver, guesses, isWinner, puzzleNumber],
  );

  /** Submitted guesses as plain words, for saving the game. */
  const submittedWords = useMemo(
    () => guesses.map((row) => row.map(({ letter }) => letter).join('')),
    [guesses],
  );

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET', solution: pickSolution(solution) });
  }, [solution]);

  const showNotice = useCallback((text: string) => {
    dispatch({ type: 'SHOW_NOTICE', text });
  }, []);

  return {
    solution,
    rows,
    currentRow: guesses.length,
    draft,
    gameOver,
    isWinner,
    notice: notice?.text ?? null,
    letterStatuses,
    shareString,
    submittedWords,
    onKey,
    resetGame,
    showNotice,
  };
};
