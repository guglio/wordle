import { renderHook, act, fireEvent } from '@testing-library/react';
import { useWordleGame } from '../hooks/useWordleGame';
import { ANSWERS } from '../data/words';

type HookResult = { current: ReturnType<typeof useWordleGame> };

const typeWord = (result: HookResult, word: string) => {
  act(() => {
    for (const letter of word) result.current.onKey(letter);
    result.current.onKey('Enter');
  });
};

describe('useWordleGame hook', () => {
  test('uses the provided solution', () => {
    const { result } = renderHook(() => useWordleGame('TESTS'));
    expect(result.current.solution).toBe('TESTS');
  });

  test('picks a random answer when no solution is provided', () => {
    const { result } = renderHook(() => useWordleGame());
    expect(ANSWERS).toContain(result.current.solution);
  });

  test('starts with six empty rows', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    expect(result.current.rows).toHaveLength(6);
    expect(result.current.rows.flat().every((l) => l.letter === '')).toBe(true);
    expect(result.current.currentRow).toBe(0);
    expect(result.current.shareString).toBeUndefined();
  });

  test('shows the draft in the current row', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    typeWord(result, 'SLATE');
    act(() => {
      result.current.onKey('c');
      result.current.onKey('r');
    });
    expect(result.current.currentRow).toBe(1);
    expect(result.current.rows[1].map((l) => l.letter)).toEqual(['C', 'R', '', '', '']);
  });

  test('onKey reports which keys it used', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    let used: boolean[] = [];
    act(() => {
      used = ['a', 'Backspace', 'Enter', 'Tab', '1', 'ArrowLeft'].map(result.current.onKey);
    });
    expect(used).toEqual([true, true, true, false, false, false]);
  });

  test('resetGame picks a different solution and clears the board', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    typeWord(result, 'SLATE');
    act(() => result.current.resetGame());
    expect(result.current.solution).not.toBe('CRANE');
    expect(ANSWERS).toContain(result.current.solution);
    expect(result.current.currentRow).toBe(0);
    expect(result.current.gameOver).toBe(false);
  });

  test('exposes the share string once the game is over', () => {
    const { result } = renderHook(() => useWordleGame('CRANE'));
    typeWord(result, 'SLATE');
    typeWord(result, 'CRANE');
    expect(result.current.isWinner).toBe(true);
    expect(result.current.shareString).toBe('Wordle 2/6\n⬜⬜🟩⬜🟩\n🟩🟩🟩🟩🟩');
  });

  test('notices disappear after a moment', () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useWordleGame('CRANE'));
      act(() => {
        result.current.onKey('Enter');
      });
      expect(result.current.notice).toBe('Not enough letters');
      act(() => vi.advanceTimersByTime(1500));
      expect(result.current.notice).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  describe('physical keyboard', () => {
    test('types letters and handles Backspace', () => {
      const { result } = renderHook(() => useWordleGame('CRANE'));
      act(() => {
        fireEvent.keyDown(window, { key: 'c' });
        fireEvent.keyDown(window, { key: 'r' });
        fireEvent.keyDown(window, { key: 'Backspace' });
      });
      expect(result.current.draft).toBe('C');
    });

    test('ignores shortcuts with modifier keys', () => {
      const { result } = renderHook(() => useWordleGame('CRANE'));
      act(() => {
        fireEvent.keyDown(window, { key: 'a', ctrlKey: true });
        fireEvent.keyDown(window, { key: 'a', metaKey: true });
        fireEvent.keyDown(window, { key: 'a', altKey: true });
      });
      expect(result.current.draft).toBe('');
    });

    test('leaves Enter on a focused button to the button', () => {
      const { result } = renderHook(() => useWordleGame('CRANE'));
      const button = document.createElement('button');
      document.body.appendChild(button);
      act(() => {
        fireEvent.keyDown(window, { key: 'Enter' });
      });
      expect(result.current.notice).toBe('Not enough letters');
      act(() => result.current.resetGame());
      act(() => {
        fireEvent.keyDown(button, { key: 'Enter' });
      });
      expect(result.current.notice).toBeNull();
      button.remove();
    });

    test('stops listening on unmount', () => {
      const { result, unmount } = renderHook(() => useWordleGame('CRANE'));
      unmount();
      fireEvent.keyDown(window, { key: 'a' });
      expect(result.current.draft).toBe('');
    });
  });
});
