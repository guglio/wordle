import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Countdown } from '../Countdown/Countdown';
import './modal.css';

interface ModalProps {
  isWinner: boolean;
  solution: string;
  onClose: () => void;
  onReset: () => void;
  /** Label of the reset button, e.g. "Play Again" or "Practice". */
  resetLabel?: string;
  shareString?: string;
  onCopyShare?: () => void;
  /** When set (daily game), shows a countdown to the next puzzle. */
  nextPuzzleAt?: Date;
}

export const Modal = ({
  isWinner,
  solution,
  onClose,
  onReset,
  resetLabel = 'Play Again',
  shareString,
  onCopyShare,
  nextPuzzleAt,
}: ModalProps) => {
  const message = isWinner ? '🎉 You win!' : `😢 Word was ${solution}`;
  const contentRef = useRef<HTMLDivElement>(null);

  // Move focus into the dialog when it opens.
  useEffect(() => {
    contentRef.current?.querySelector<HTMLButtonElement>('.btn-reset')?.focus();
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    // Keep Tab focus inside the dialog.
    if (e.key === 'Tab' && contentRef.current) {
      const focusable = Array.from(
        contentRef.current.querySelectorAll<HTMLElement>('button'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className='wordle-modal' onKeyDown={handleKeyDown} onClick={(e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    }}>
      <div
        className='modal-content'
        ref={contentRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby='modal-title'
      >
        <div className='modal-header'>
          <h2 className='modal-title' id='modal-title'>
            {isWinner ? 'Congratulations!' : 'Game Over'}
          </h2>
          <button className='modal-close' onClick={onClose} aria-label='Close'>
            ×
          </button>
        </div>
        <div className='modal-body'>
          <p className='message'>{message}</p>
          {shareString && (
            <div className='share-preview'>{shareString}</div>
          )}
          {nextPuzzleAt && (
            <p className='next-puzzle'>
              Next word in <Countdown to={nextPuzzleAt} />
            </p>
          )}
          <div className='modal-actions'>
            {shareString && (
              <button
                className='btn-share'
                onClick={(e) => {
                  e.stopPropagation();
                  onCopyShare?.();
                }}
              >
                Share
              </button>
            )}
            <button
              className='btn-reset'
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
            >
              {resetLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
