import { act, renderHook } from '@testing-library/react';
import { useDailyPuzzle } from '../hooks/useDailyPuzzle';

describe('useDailyPuzzle', () => {
  afterEach(() => vi.useRealTimers());

  test("returns today's puzzle and when the next one unlocks", () => {
    const now = () => new Date(2026, 11, 17, 9, 0);
    const { result } = renderHook(() => useDailyPuzzle(now));
    expect(result.current.puzzleNumber).toBe(3);
    expect(result.current.nextPuzzleAt).toEqual(new Date(2026, 11, 18));
  });

  test('moves to the next puzzle after midnight', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 15, 23, 59, 0));
    const { result } = renderHook(() => useDailyPuzzle());
    expect(result.current.puzzleNumber).toBe(1);

    act(() => vi.advanceTimersByTime(2 * 60 * 1000));
    expect(result.current.puzzleNumber).toBe(2);
  });

  test('re-checks the date when the page becomes visible', () => {
    let current = new Date(2026, 11, 15, 12, 0);
    const { result } = renderHook(() => useDailyPuzzle(() => current));
    current = new Date(2026, 11, 16, 8, 0);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.puzzleNumber).toBe(2);
  });
});
