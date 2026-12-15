import { ALLOWED_WORDS, ANSWERS, isAllowedWord } from '../data/words';

describe('word lists', () => {
  test('answers are unique 5-letter upper-case words', () => {
    expect(new Set(ANSWERS).size).toBe(ANSWERS.length);
    ANSWERS.forEach((word) => expect(word).toMatch(/^[A-Z]{5}$/));
  });

  test('every answer is an allowed guess', () => {
    const missing = ANSWERS.filter((word) => !ALLOWED_WORDS.has(word));
    expect(missing).toEqual([]);
  });

  test('the dictionary only holds 5-letter upper-case words', () => {
    expect(ALLOWED_WORDS.size).toBeGreaterThan(10000);
    ALLOWED_WORDS.forEach((word) => expect(word).toMatch(/^[A-Z]{5}$/));
  });

  test('isAllowedWord', () => {
    expect(isAllowedWord('CARDS')).toBe(true);
    expect(isAllowedWord('QWERT')).toBe(false);
  });
});
