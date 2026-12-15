import { ANSWERS } from '../data/words';
import {
  DAILY_ANSWERS,
  getDailySolution,
  getNextPuzzleTime,
  getPuzzleNumber,
} from '../game/daily';

describe('daily puzzle', () => {
  test('puzzle #1 is 15 Dec 2026, counted in local days', () => {
    expect(getPuzzleNumber(new Date(2026, 11, 15, 0, 0))).toBe(1);
    expect(getPuzzleNumber(new Date(2026, 11, 15, 23, 59))).toBe(1);
    expect(getPuzzleNumber(new Date(2026, 11, 16, 0, 0))).toBe(2);
    expect(getPuzzleNumber(new Date(2027, 11, 15, 12, 0))).toBe(366);
  });

  test('daylight-saving changes do not skip or repeat a puzzle', () => {
    // Late March / late October cover both EU and US DST changes.
    const numbers: number[] = [];
    for (let d = new Date(2027, 2, 1, 12); d < new Date(2027, 10, 30); ) {
      numbers.push(getPuzzleNumber(d));
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12);
    }
    numbers.forEach((n, i) => i > 0 && expect(n - numbers[i - 1]).toBe(1));
  });

  test('the daily order is a fixed shuffle of every answer', () => {
    expect([...DAILY_ANSWERS].sort()).toEqual([...ANSWERS].sort());
    expect(DAILY_ANSWERS).not.toEqual(ANSWERS);
    // Pinned so an accidental change to the schedule is noticed.
    expect(DAILY_ANSWERS.slice(0, 5)).toEqual(['GRAPE', 'RIVER', 'TRUST', 'CLICK', 'BUILD']);
  });

  test('getDailySolution follows the order and wraps around', () => {
    expect(getDailySolution(1)).toBe('GRAPE');
    expect(getDailySolution(2)).toBe('RIVER');
    expect(getDailySolution(DAILY_ANSWERS.length + 1)).toBe('GRAPE');
    expect(getDailySolution(0)).toBe(DAILY_ANSWERS.at(-1));
  });

  test('the next puzzle unlocks at local midnight', () => {
    expect(getNextPuzzleTime(new Date(2026, 11, 15, 18, 30))).toEqual(
      new Date(2026, 11, 16, 0, 0),
    );
    expect(getNextPuzzleTime(new Date(2026, 11, 31, 23, 59))).toEqual(
      new Date(2027, 0, 1, 0, 0),
    );
  });
});
