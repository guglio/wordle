export type LetterStatus = 'GREEN' | 'YELLOW' | 'GREY' | 'EMPTY';

export interface GuessLetter {
  letter: string;
  status: LetterStatus;
}

/** One row of the board: always WORD_LENGTH letters. */
export type BoardRow = GuessLetter[];
