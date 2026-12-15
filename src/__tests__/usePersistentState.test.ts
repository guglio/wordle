import { act, renderHook } from '@testing-library/react';
import { usePersistentState } from '../hooks/usePersistentState';

describe('usePersistentState', () => {
  beforeEach(() => localStorage.clear());

  test('uses the initial value when nothing is stored', () => {
    const { result } = renderHook(() => usePersistentState('key', false));
    expect(result.current[0]).toBe(false);
  });

  test('saves updates and restores them on the next mount', () => {
    const first = renderHook(() => usePersistentState('key', false));
    act(() => first.result.current[1](true));
    expect(localStorage.getItem('key')).toBe('true');
    first.unmount();

    const second = renderHook(() => usePersistentState('key', false));
    expect(second.result.current[0]).toBe(true);
  });

  test('falls back to the initial value on corrupt data', () => {
    localStorage.setItem('key', '{not json');
    const { result } = renderHook(() => usePersistentState('key', 7));
    expect(result.current[0]).toBe(7);
  });
});
