import type { GuessLetter, BoardRow, LetterStatus } from './types';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export const EMPTY_LETTER: GuessLetter = { letter: '', status: 'EMPTY' };

export const emptyRow = (): BoardRow => Array(WORD_LENGTH).fill(EMPTY_LETTER);

/**
 * Scores a guess against the solution with the classic two-pass algorithm:
 * exact matches first, then misplaced letters, each solution letter being
 * used at most once (so duplicate letters are handled correctly).
 */
export const evaluateGuess = (guess: string, solution: string): LetterStatus[] => {
  const solutionChars: (string | null)[] = solution.split('');
  const status: LetterStatus[] = Array(guess.length).fill('GREY');

  guess.split('').forEach((letter, i) => {
    if (letter === solutionChars[i]) {
      status[i] = 'GREEN';
      solutionChars[i] = null;
    }
  });

  guess.split('').forEach((letter, i) => {
    if (status[i] === 'GREEN') return;
    const idx = solutionChars.indexOf(letter);
    if (idx !== -1) {
      status[i] = 'YELLOW';
      solutionChars[idx] = null;
    }
  });

  return status;
};

export const scoreGuess = (guess: string, solution: string): BoardRow => {
  const statuses = evaluateGuess(guess, solution);
  return guess.split('').map((letter, i) => ({ letter, status: statuses[i] }));
};

const STATUS_RANK: Record<LetterStatus, number> = {
  EMPTY: 0,
  GREY: 1,
  YELLOW: 2,
  GREEN: 3,
};

/** Best status seen so far for each letter, for colouring the keyboard. */
export const getLetterStatuses = (guesses: BoardRow[]) => {
  const statuses: Record<string, LetterStatus> = {};
  guesses.flat().forEach(({ letter, status }) => {
    const current = statuses[letter] ?? 'EMPTY';
    if (STATUS_RANK[status] > STATUS_RANK[current]) {
      statuses[letter] = status;
    }
  });
  return statuses;
};

const SHARE_EMOJI: Record<LetterStatus, string> = {
  GREEN: '🟩',
  YELLOW: '🟨',
  GREY: '⬜',
  EMPTY: '⬜',
};

/** Share text; daily games include the puzzle number ("Wordle #12 3/6"). */
export const getShareString = (
  guesses: BoardRow[],
  isWinner: boolean,
  puzzleNumber?: number,
) => {
  const rows = guesses.map((row) =>
    row.map(({ status }) => SHARE_EMOJI[status]).join(''),
  );
  const score = isWinner ? String(guesses.length) : 'X';
  const title = puzzleNumber === undefined ? 'Wordle' : `Wordle #${puzzleNumber}`;
  return [`${title} ${score}/${MAX_GUESSES}`, ...rows].join('\n');
};
