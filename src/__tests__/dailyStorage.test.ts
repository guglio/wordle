import { loadDailyGuesses, saveDailyGuesses } from '../game/dailyStorage';

describe('daily storage', () => {
  beforeEach(() => localStorage.clear());

  test('round-trips the guesses of the same puzzle', () => {
    saveDailyGuesses(3, ['SLATE', 'CRANE']);
    expect(loadDailyGuesses(3)).toEqual(['SLATE', 'CRANE']);
  });

  test("ignores another day's game", () => {
    saveDailyGuesses(3, ['SLATE']);
    expect(loadDailyGuesses(4)).toEqual([]);
  });

  test('ignores missing or corrupt data', () => {
    expect(loadDailyGuesses(1)).toEqual([]);
    localStorage.setItem('wordle.daily', '{oops');
    expect(loadDailyGuesses(1)).toEqual([]);
    localStorage.setItem('wordle.daily', JSON.stringify({ puzzle: 1, guesses: 'SLATE' }));
    expect(loadDailyGuesses(1)).toEqual([]);
  });
});
