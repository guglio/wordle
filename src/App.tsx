import { useState } from 'react';
import { GuessRow } from './Components/GuessRow/GuessRow';
import { Keyboard } from './Components/Keyboard/Keyboard';
import { Modal } from './Components/Modal/Modal';
import { Toast } from './Components/Toast/Toast';
import { usePersistentState } from './hooks/usePersistentState';
import { useWordleGame } from './hooks/useWordleGame';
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

interface AppProps {
  /** Fixed first solution; defaults to the dev `?word=` param or a random word. */
  initialSolution?: string;
}

function App({ initialSolution = getDevSolution() }: AppProps) {
  const {
    solution,
    rows,
    currentRow,
    gameOver,
    isWinner,
    notice,
    letterStatuses,
    shareString,
    onKey,
    resetGame,
    showNotice,
  } = useWordleGame(initialSolution);

  const [highContrast, setHighContrast] = usePersistentState(
    'wordle.highContrast',
    false,
  );
  const [modalDismissed, setModalDismissed] = useState(false);
  const showModal = gameOver && !modalDismissed;

  const handleReset = () => {
    resetGame();
    setModalDismissed(false);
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
    <div className={highContrast ? 'app high-contrast' : 'app'}>
      <header className='app-header'>
        <h1>Wordle</h1>
        <label className='setting'>
          <input
            type='checkbox'
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
          />
          Colour-blind mode
        </label>
      </header>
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
