import type { LetterStatus } from '../../game/types';
import './keyboard.css';

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Backspace'],
];

interface KeyboardProps {
  letterStatuses: Record<string, LetterStatus>;
  onKey: (key: string) => void;
}

export const Keyboard = ({ letterStatuses, onKey }: KeyboardProps) => {
  return (
    <div className='keyboard' role='group' aria-label='Keyboard'>
      {ROWS.map((row, rowIndex) => (
        <div className='keyboard-row' key={rowIndex}>
          {row.map((key) => {
            const isWide = key.length > 1;
            const status = letterStatuses[key]?.toLowerCase() ?? 'unused';
            return (
              <button
                key={key}
                type='button'
                className={`key ${isWide ? 'key-wide' : status}`}
                aria-label={key === 'Backspace' ? 'Backspace' : undefined}
                onClick={(e) => {
                  // Drop focus so a later physical Enter submits the guess
                  // instead of re-clicking this key.
                  e.currentTarget.blur();
                  onKey(key);
                }}
              >
                {key === 'Backspace' ? '⌫' : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
