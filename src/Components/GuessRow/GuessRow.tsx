import './guessRow.css';

const LetterTile = ({ letter, status }: GuessLetter) => {
  return <span className={`letter ${status.toLowerCase()}`}>{letter}</span>;
};

interface GuessRowProps extends GuessType {
  /** Shakes the row, e.g. after an invalid guess. */
  invalid?: boolean;
}

export const GuessRow = ({ letters, invalid = false }: GuessRowProps) => {
  return (
    <div className={invalid ? 'guess invalid' : 'guess'}>
      {letters.map(({ letter, status }, i) => (
        <LetterTile letter={letter} key={`${letter}-${i}`} status={status} />
      ))}
    </div>
  );
};
