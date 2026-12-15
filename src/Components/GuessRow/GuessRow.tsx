import type { BoardRow, GuessLetter, LetterStatus } from '../../game/types';
import './guessRow.css';

const STATUS_LABEL: Record<LetterStatus, string> = {
  GREEN: 'correct',
  YELLOW: 'in the word, wrong spot',
  GREY: 'not in the word',
  EMPTY: '',
};

const LetterTile = ({ letter, status }: GuessLetter) => {
  const label = letter
    ? [letter, STATUS_LABEL[status]].filter(Boolean).join(', ')
    : 'empty';
  return (
    <span className={`letter ${status.toLowerCase()}`} role='img' aria-label={label}>
      {letter}
    </span>
  );
};

interface GuessRowProps {
  letters: BoardRow;
  /** 1-based row number, used in the accessible label. */
  rowNumber: number;
  /** Shakes the row, e.g. after an invalid guess. */
  invalid?: boolean;
}

export const GuessRow = ({ letters, rowNumber, invalid = false }: GuessRowProps) => {
  return (
    <div
      className={invalid ? 'guess invalid' : 'guess'}
      role='group'
      aria-label={`Guess ${rowNumber}`}
    >
      {letters.map(({ letter, status }, i) => (
        <LetterTile key={i} letter={letter} status={status} />
      ))}
    </div>
  );
};
