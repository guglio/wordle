import { useState } from 'react';
import { GuessRow } from './Components/GuessRow/GuessRow';
import { Keyboard } from './Components/Keyboard/Keyboard';
import { Modal } from './Components/Modal/Modal';
import { Toast } from './Components/Toast/Toast';
import { useWordleGame } from './hooks/useGameStatus';
import './App.css';

/**
 * In development, `?word=crane` fixes the first solution so a game can be
 * tested quickly. Production builds strip this branch and always pick a
 * random word.
 */
const getDevSolution = (): string | undefined => {
  if (!import.meta.env.DEV) return undefined;
  const word = new URLSearchParams(window.location.search)
    .get('word')
    ?.toUpperCase();
  return word && /^[A-Z]{5}$/.test(word) ? word : undefined;
};

function App() {
  const [initialSolution] = useState(getDevSolution);
  const {
    solution,
    guesses,
    currentRow,
    gameOver,
    isWinner,
    notice,
    letterStatuses,
    onKey,
    getCurrentGuess,
    resetGame,
    getShareString,
  } = useWordleGame(initialSolution);

  const [modalDismissed, setModalDismissed] = useState(false);
  const showModal = gameOver && !modalDismissed;
  const shareString = gameOver ? getShareString() : undefined;

  const handleReset = () => {
    resetGame();
    setModalDismissed(false);
  };

  const handleCopyShare = async () => {
    if (shareString) {
      try {
        await navigator.clipboard.writeText(shareString);
        alert('Copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy: ', err);
        alert('Failed to copy text');
      }
    }
  };

  return (
    <div className='app'>
      <header>
        <h1>Wordle</h1>
      </header>
      <main>
        <div className='board'>
          {guesses.map((row, idx) => (
            <GuessRow
              key={idx}
              letters={idx === currentRow && !gameOver ? getCurrentGuess() : row.letters}
              invalid={idx === currentRow && notice !== null}
            />
          ))}
        </div>
        {gameOver && !showModal && (
          <div className='game-over-actions'>
            <button type='button' onClick={() => setModalDismissed(false)}>
              See result
            </button>
            <button type='button' onClick={handleReset}>
              New game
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
          onReset={handleReset}
          shareString={shareString}
          onCopyShare={handleCopyShare}
        />
      )}
    </div>
  );
}

export default App;
