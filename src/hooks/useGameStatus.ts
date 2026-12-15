import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ANSWERS, isAllowedWord } from '../data/words';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
const NOTICE_DURATION_MS = 1500;

const EMPTY_LETTER: GuessLetter = { letter: '', status: 'EMPTY' };

const EMPTY_ROW: GuessType = {
  letters: Array(WORD_LENGTH).fill(EMPTY_LETTER),
};

const STATUS_RANK: Record<LetterStatus, number> = {
  EMPTY: 0,
  GREY: 1,
  YELLOW: 2,
  GREEN: 3,
};

const pickSolution = (exclude?: string) => {
  const candidates = ANSWERS.filter((word) => word !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
};

const setInitState = (solution: string) => {
  return {
    guesses: Array(MAX_GUESSES).fill(EMPTY_ROW),
    currentRow: 0,
    currentCol: 0,
    draft: '',
    solution,
    gameOver: false,
    isWinner: false,
  };
};

/**
 * @param initialSolution Fixed solution for the first game (used for testing).
 *   When omitted, a random word is picked from the answer list.
 */
export const useWordleGame = (initialSolution?: string) => {
  const [gameState, setGameState] = useState<GameState>(() =>
    setInitState(initialSolution ?? pickSolution()),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showNotice = useCallback((text: string) => {
    clearTimeout(noticeTimer.current);
    setNotice(text);
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const evaluateGuess = useCallback(
    (guessWord: string) => {
      const solutionChars: (string | null)[] = gameState.solution.split('');
      const guessChars: (string | null)[] = guessWord.split('');

      const status: LetterStatus[] = Array(WORD_LENGTH).fill('GREY');

      guessChars.forEach((letter, i) => {
        if (letter === solutionChars[i]) {
          status[i] = 'GREEN';
          solutionChars[i] = null;
          guessChars[i] = null;
        }
      });

      guessChars.forEach((letter, i) => {
        if (letter === null) return;
        const idx = solutionChars.indexOf(letter);
        if (idx !== -1) {
          status[i] = 'YELLOW';
          solutionChars[idx] = null;
        }
      });

      return status;
    },
    [gameState.solution],
  );

  /**
   * Handles one key press. `key` is either a single letter, 'Enter' or
   * 'Backspace'; anything else is ignored. Returns true when the key was used.
   */
  const onKey = useCallback(
    (key: string): boolean => {
      if (gameState.gameOver) return false;

      if (key === 'Backspace') {
        setGameState((s) => ({
          ...s,
          draft: s.draft.slice(0, -1),
          currentCol: Math.max(0, s.currentCol - 1),
        }));
        return true;
      }

      if (key === 'Enter') {
        const guessWord = gameState.draft;
        if (guessWord.length !== WORD_LENGTH) {
          showNotice('Not enough letters');
          return true;
        }
        if (!isAllowedWord(guessWord)) {
          showNotice('Not in word list');
          return true;
        }

        const statuses = evaluateGuess(guessWord);

        setGameState((prev) => {
          const updatedGuesses = [...prev.guesses];
          updatedGuesses[prev.currentRow] = {
            letters: guessWord.split('').map((char, i) => ({
              letter: char,
              status: statuses[i],
            })),
          };

          const isWinner = statuses.every((status) => status === 'GREEN');
          const gameOver = isWinner || prev.currentRow + 1 >= MAX_GUESSES;

          return {
            ...prev,
            guesses: updatedGuesses,
            currentRow: gameOver ? prev.currentRow : prev.currentRow + 1,
            currentCol: 0,
            draft: '',
            gameOver,
            isWinner,
          };
        });
        return true;
      }

      if (/^[a-zA-Z]$/.test(key)) {
        if (gameState.draft.length < WORD_LENGTH) {
          setGameState((state) => ({
            ...state,
            draft: state.draft + key.toUpperCase(),
            currentCol: Math.min(WORD_LENGTH, state.currentCol + 1),
          }));
        }
        return true;
      }

      return false;
    },
    [gameState.draft, gameState.gameOver, evaluateGuess, showNotice],
  );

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

  const getCurrentGuess = useCallback((): GuessLetter[] => {
    const typed = gameState.draft
      .split('')
      .map((letter): GuessLetter => ({ letter, status: 'EMPTY' }));
    const padding = Array(WORD_LENGTH - typed.length).fill(EMPTY_LETTER);
    return [...typed, ...padding];
  }, [gameState.draft]);

  /** Best status seen so far for each letter, for colouring the keyboard. */
  const letterStatuses = useMemo(() => {
    const statuses: Record<string, LetterStatus> = {};
    gameState.guesses.forEach((row) =>
      row.letters.forEach(({ letter, status }) => {
        if (!letter) return;
        const current = statuses[letter] ?? 'EMPTY';
        if (STATUS_RANK[status] > STATUS_RANK[current]) {
          statuses[letter] = status;
        }
      }),
    );
    return statuses;
  }, [gameState.guesses]);

  const resetGame = useCallback(() => {
    setGameState(setInitState(pickSolution(gameState.solution)));
    setNotice(null);
  }, [gameState.solution]);

  const getShareString = useCallback(() => {
    const submittedRows = gameState.guesses.filter((row) =>
      row.letters.some((l) => l.status !== 'EMPTY'),
    );
    const rows = submittedRows.map((row) =>
      row.letters
        .map((l) => {
          switch (l.status) {
            case 'GREEN':
              return '🟩';
            case 'YELLOW':
              return '🟨';
            default:
              return '⬜';
          }
        })
        .join(''),
    );
    const score = gameState.isWinner ? String(rows.length) : 'X';
    const header = `Wordle ${score}/${MAX_GUESSES}`;
    return [header, ...rows].join('\n');
  }, [gameState.guesses, gameState.isWinner]);

  return {
    ...gameState,
    notice,
    letterStatuses,
    evaluateGuess,
    onKey,
    getCurrentGuess,
    resetGame,
    getShareString,
  };
};
