import { renderHook, act, fireEvent } from '@testing-library/react';
import { useWordleGame } from '../hooks/useGameStatus';
import { ANSWERS } from '../data/words';

const type = (result: { current: ReturnType<typeof useWordleGame> }, word: string) => {
  for (const letter of word) {
    act(() => {
      result.current.onKey(letter);
    });
  }
  act(() => {
    result.current.onKey('Enter');
  });
};

describe('useWordleGame hook', () => {
  test('initializes with provided solution', () => {
    const solution = 'TESTS';
    const { result } = renderHook(() => useWordleGame(solution));
    expect(result.current.solution).toBe(solution);
  });

  test('picks a random answer when no solution is provided', () => {
    const { result } = renderHook(() => useWordleGame());
    expect(ANSWERS).toContain(result.current.solution);
  });

  test('resetGame picks a new solution and resets state', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    const initialSolution = result.current.solution;

    act(() => {
      result.current.resetGame();
    });

    // solution should be a 5-letter uppercase string (from word list)
    expect(typeof result.current.solution).toBe('string');
    expect(result.current.solution.length).toBe(5);
    expect(/^[A-Z]+$/.test(result.current.solution)).toBe(true);

    // state reset: guesses array of 6 rows, each row letters array of 5 empty letters
    expect(result.current.guesses).toHaveLength(6);
    expect(
      result.current.guesses.every(
        (g) =>
          g.letters.length === 5 &&
          g.letters.every((l) => l.letter === '' && l.status === 'EMPTY')
      )
    ).toBe(true);
    expect(result.current.currentRow).toBe(0);
    expect(result.current.currentCol).toBe(0);
    expect(result.current.draft).toBe('');
    expect(result.current.gameOver).toBe(false);
    expect(result.current.solution).not.toBe(initialSolution);
    expect(result.current.isWinner).toBe(false);
  });

  test('rejects words that are not in the word list', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    type(result, 'QWERT');
    expect(result.current.currentRow).toBe(0);
    expect(result.current.draft).toBe('QWERT');
    expect(result.current.notice).toBe('Not in word list');
  });

  test('rejects guesses that are too short', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    type(result, 'CRA');
    expect(result.current.currentRow).toBe(0);
    expect(result.current.notice).toBe('Not enough letters');
  });

  test('share string counts guesses on a win', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    type(result, 'SLATE');
    type(result, 'CRANE');
    expect(result.current.isWinner).toBe(true);
    expect(result.current.getShareString()).toBe(
      'Wordle 2/6\n⬜⬜🟩⬜🟩\n🟩🟩🟩🟩🟩',
    );
  });

  test('share string uses X/6 on a loss', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    for (let i = 0; i < 6; i++) type(result, 'SLATE');
    expect(result.current.gameOver).toBe(true);
    expect(result.current.isWinner).toBe(false);
    const share = result.current.getShareString();
    expect(share.split('\n')[0]).toBe('Wordle X/6');
    expect(share.split('\n')).toHaveLength(7);
  });

  test('handles physical keyboard events on window', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    act(() => {
      fireEvent.keyDown(window, { key: 'c' });
      fireEvent.keyDown(window, { key: 'r' });
      fireEvent.keyDown(window, { key: 'Backspace' });
      fireEvent.keyDown(window, { key: 'a', ctrlKey: true });
    });
    expect(result.current.draft).toBe('C');
  });

  test('tracks the best status per letter for the keyboard', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    type(result, 'REACT');
    expect(result.current.letterStatuses).toMatchObject({
      R: 'YELLOW',
      E: 'YELLOW',
      A: 'GREEN',
      C: 'YELLOW',
      T: 'GREY',
    });
  });
});
