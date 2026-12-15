import { useEffect, useState } from 'react';
import { getNextPuzzleTime, getPuzzleNumber } from '../game/daily';

const systemNow = () => new Date();

const currentPuzzle = (now: Date) => ({
  puzzleNumber: getPuzzleNumber(now),
  nextPuzzleAt: getNextPuzzleTime(now),
});

/**
 * Today's puzzle number, updated at local midnight. Timers in background
 * tabs (or a sleeping laptop) can fire late, so it also re-checks when the
 * page becomes visible again.
 */
export const useDailyPuzzle = (now: () => Date = systemNow) => {
  const [puzzle, setPuzzle] = useState(() => currentPuzzle(now()));

  useEffect(() => {
    const refresh = () =>
      setPuzzle((prev) => {
        const next = currentPuzzle(now());
        return next.puzzleNumber === prev.puzzleNumber ? prev : next;
      });

    const timer = setTimeout(
      refresh,
      Math.max(0, puzzle.nextPuzzleAt.getTime() - now().getTime()) + 1000,
    );
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [now, puzzle.nextPuzzleAt]);

  return puzzle;
};
