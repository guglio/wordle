import { ANSWERS } from '../data/words';

/** Puzzle #1 was played on this (local) calendar day. */
const FIRST_PUZZLE = { year: 2026, month: 11, day: 15 }; // 15 Dec 2026 (month is 0-based)
const DAY_MS = 24 * 60 * 60 * 1000;
const SHUFFLE_SEED = 20261215;

/** Small seeded PRNG (mulberry32): same sequence everywhere for a given seed. */
const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Daily order of the answers: a fixed shuffle, so consecutive days don't
 * follow the alphabet. Editing answers.ts changes this order, which changes
 * every daily word from then on, so prefer appending to the list.
 */
export const DAILY_ANSWERS: readonly string[] = (() => {
  const words = [...ANSWERS];
  const random = seededRandom(SHUFFLE_SEED);
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
})();

/**
 * Puzzle number for the player's local calendar day. Days are counted with
 * UTC arithmetic on the local date so daylight-saving changes don't matter.
 */
export const getPuzzleNumber = (date: Date): number => {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const first = Date.UTC(FIRST_PUZZLE.year, FIRST_PUZZLE.month, FIRST_PUZZLE.day);
  return Math.round((today - first) / DAY_MS) + 1;
};

export const getDailySolution = (puzzleNumber: number): string => {
  const count = DAILY_ANSWERS.length;
  const index = (((puzzleNumber - 1) % count) + count) % count;
  return DAILY_ANSWERS[index];
};

/** Local midnight at the start of the next day, when the next puzzle unlocks. */
export const getNextPuzzleTime = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

const pad = (n: number) => String(n).padStart(2, '0');

/** Formats a duration as hh:mm:ss (never negative). */
export const formatRemaining = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return `${pad(hours)}:${pad(minutes)}:${pad(total % 60)}`;
};
