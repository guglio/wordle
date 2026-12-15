import { useEffect, useState } from 'react';
import { loadDailyGuesses, saveDailyGuesses } from '../../game/dailyStorage';
import { useWordleGame } from '../../hooks/useWordleGame';
import { GuessRow } from '../GuessRow/GuessRow';
import { Keyboard } from '../Keyboard/Keyboard';
import { Modal } from '../Modal/Modal';
import { Toast } from '../Toast/Toast';

type GameProps =
  | {
      mode: 'daily';
      puzzleNumber: number;
      solution: string;
      nextPuzzleAt: Date;
      /** Leaves the finished daily game for practice mode. */
      onPractice: () => void;
    }
  | {
      mode: 'practice';
      /** First practice word; random when omitted. */
      solution?: string;
    };

/**
 * One game board. Mount it with a `key` per mode and daily puzzle so state
 * starts fresh when either changes.
 */
export const Game = (props: GameProps) => {
  const isDaily = props.mode === 'daily';
  const puzzleNumber = isDaily ? props.puzzleNumber : undefined;

  const [savedGuesses] = useState(() =>
    puzzleNumber === undefined ? [] : loadDailyGuesses(puzzleNumber),
  );
  const {
    solution,
    rows,
    currentRow,
    gameOver,
    isWinner,
    notice,
    letterStatuses,
    shareString,
    submittedWords,
    onKey,
    resetGame,
    showNotice,
  } = useWordleGame(props.solution, { savedGuesses, puzzleNumber });

  // Save daily progress so a reload can't replay (or lose) today's game.
  useEffect(() => {
    if (puzzleNumber !== undefined) saveDailyGuesses(puzzleNumber, submittedWords);
  }, [puzzleNumber, submittedWords]);

  const [modalDismissed, setModalDismissed] = useState(false);
  const showModal = gameOver && !modalDismissed;

  // Daily: the next step is practice mode. Practice: a new random word.
  const handleNext = () => {
    if (isDaily) {
      props.onPractice();
    } else {
      resetGame();
      setModalDismissed(false);
    }
  };

  const handleCopyShare = async () => {
    if (!shareString) return;
    try {
      await navigator.clipboard.writeText(shareString);
      showNotice('Copied to clipboard');
    } catch (err) {
      console.error('Failed to copy: ', err);
      showNotice('Could not copy results');
    }
  };

  return (
    <>
      <main>
        <div className='board'>
          {rows.map((letters, idx) => (
            <GuessRow
              key={idx}
              rowNumber={idx + 1}
              letters={letters}
              invalid={idx === currentRow && notice !== null && !gameOver}
            />
          ))}
        </div>
        {gameOver && !showModal && (
          <div className='game-over-actions'>
            <button type='button' onClick={() => setModalDismissed(false)}>
              See result
            </button>
            <button type='button' onClick={handleNext}>
              {isDaily ? 'Practice' : 'New game'}
            </button>
          </div>
        )}
        <Keyboard letterStatuses={letterStatuses} onKey={onKey} />
      </main>
      <Toast message={notice} />
      {showModal && (
        <Modal
          isWinner={isWinner}
          solution={solution}
          onClose={() => setModalDismissed(true)}
          onReset={handleNext}
          resetLabel={isDaily ? 'Practice' : 'Play Again'}
          shareString={shareString}
          onCopyShare={handleCopyShare}
          nextPuzzleAt={isDaily ? props.nextPuzzleAt : undefined}
        />
      )}
    </>
  );
};
