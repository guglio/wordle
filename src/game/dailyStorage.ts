const STORAGE_KEY = 'wordle.daily';

interface SavedDaily {
  puzzle: number;
  guesses: string[];
}

/** Words already submitted for this daily puzzle ([] if none or another day). */
export const loadDailyGuesses = (puzzle: number): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedDaily | null;
    if (saved?.puzzle === puzzle && Array.isArray(saved.guesses)) {
      return saved.guesses.filter((word) => typeof word === 'string');
    }
  } catch {
    // Missing or corrupt data: start the puzzle fresh.
  }
  return [];
};

export const saveDailyGuesses = (puzzle: number, guesses: string[]) => {
  try {
    const saved: SavedDaily = { puzzle, guesses };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage unavailable (private mode, quota): the game still works.
  }
};
