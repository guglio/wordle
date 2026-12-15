import { useEffect, useState } from 'react';

/** useState that is saved to localStorage under `key`. */
export const usePersistentState = <T>(key: string, initialValue: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initialValue : (JSON.parse(stored) as T);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private mode, quota): keep in-memory value.
    }
  }, [key, value]);

  return [value, setValue] as const;
};
