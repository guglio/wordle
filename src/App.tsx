import { useState } from 'react';
import { Game } from './Components/Game/Game';
import { getDailySolution } from './game/daily';
import { useDailyPuzzle } from './hooks/useDailyPuzzle';
import { usePersistentState } from './hooks/usePersistentState';
import './App.css';

type Mode = 'daily' | 'practice';

/**
 * In development, `?word=crane` starts a practice game with that word so a
 * game can be tested quickly. Production builds strip this branch.
 */
const getDevSolution = (): string | undefined => {
  if (!import.meta.env.DEV) return undefined;
  const word = new URLSearchParams(window.location.search)
    .get('word')
    ?.toUpperCase();
  return word && /^[A-Z]{5}$/.test(word) ? word : undefined;
};

interface AppProps {
  /** First practice word; when set, the app opens in practice mode. */
  practiceSolution?: string;
  /** Clock used for the daily puzzle (injectable for tests). */
  now?: () => Date;
}

function App({ practiceSolution = getDevSolution(), now }: AppProps) {
  const [mode, setMode] = useState<Mode>(practiceSolution ? 'practice' : 'daily');
  const { puzzleNumber, nextPuzzleAt } = useDailyPuzzle(now);
  const [highContrast, setHighContrast] = usePersistentState(
    'wordle.highContrast',
    false,
  );

  return (
    <div className={highContrast ? 'app high-contrast' : 'app'}>
      <header className='app-header'>
        <h1>Wordle</h1>
        <nav className='mode-switch' aria-label='Game mode'>
          <button
            type='button'
            aria-pressed={mode === 'daily'}
            onClick={() => setMode('daily')}
          >
            Daily #{puzzleNumber}
          </button>
          <button
            type='button'
            aria-pressed={mode === 'practice'}
            onClick={() => setMode('practice')}
          >
            Practice
          </button>
        </nav>
        <label className='setting'>
          <input
            type='checkbox'
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
          />
          Colour-blind mode
        </label>
      </header>
      {mode === 'daily' ? (
        <Game
          key={`daily-${puzzleNumber}`}
          mode='daily'
          puzzleNumber={puzzleNumber}
          solution={getDailySolution(puzzleNumber)}
          nextPuzzleAt={nextPuzzleAt}
          onPractice={() => setMode('practice')}
        />
      ) : (
        <Game key='practice' mode='practice' solution={practiceSolution} />
      )}
    </div>
  );
}

export default App;
