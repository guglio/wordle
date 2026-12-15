import {
  evaluateGuess,
  getLetterStatuses,
  getShareString,
  scoreGuess,
} from '../game/logic';

describe('evaluateGuess', () => {
  test.each([
    ['CRANE', 'CRANE', ['GREEN', 'GREEN', 'GREEN', 'GREEN', 'GREEN']],
    ['SLOTH', 'CRANE', ['GREY', 'GREY', 'GREY', 'GREY', 'GREY']],
    ['REACT', 'CRANE', ['YELLOW', 'YELLOW', 'GREEN', 'YELLOW', 'GREY']],
    // Each solution letter is matched at most once.
    ['SPEED', 'ERASE', ['YELLOW', 'GREY', 'YELLOW', 'YELLOW', 'GREY']],
    ['SPEED', 'ABIDE', ['GREY', 'GREY', 'YELLOW', 'GREY', 'YELLOW']],
    ['LLAMA', 'HELLO', ['YELLOW', 'YELLOW', 'GREY', 'GREY', 'GREY']],
    // An exact match wins over an earlier misplaced copy of the same letter.
    ['EAGLE', 'CRANE', ['GREY', 'YELLOW', 'GREY', 'GREY', 'GREEN']],
    // The green O uses one O of FLOOR; the earlier O still finds the other.
    ['ROBOT', 'FLOOR', ['YELLOW', 'YELLOW', 'GREY', 'GREEN', 'GREY']],
  ])('%s against %s', (guess, solution, expected) => {
    expect(evaluateGuess(guess, solution)).toEqual(expected);
  });
});

describe('getLetterStatuses', () => {
  test('keeps the best status seen for each letter', () => {
    const guesses = [scoreGuess('REACT', 'CRANE'), scoreGuess('CRAMP', 'CRANE')];
    expect(getLetterStatuses(guesses)).toEqual({
      R: 'GREEN', // yellow first, then green
      E: 'YELLOW',
      A: 'GREEN',
      C: 'GREEN',
      T: 'GREY',
      M: 'GREY',
      P: 'GREY',
    });
  });

  test('is empty before any guess', () => {
    expect(getLetterStatuses([])).toEqual({});
  });
});

describe('getShareString', () => {
  test('shows the number of guesses on a win', () => {
    const guesses = [scoreGuess('SLATE', 'CRANE'), scoreGuess('CRANE', 'CRANE')];
    expect(getShareString(guesses, true)).toBe(
      'Wordle 2/6\n⬜⬜🟩⬜🟩\n🟩🟩🟩🟩🟩',
    );
  });

  test('includes the puzzle number for daily games', () => {
    const guesses = [scoreGuess('CRANE', 'CRANE')];
    expect(getShareString(guesses, true, 12)).toBe('Wordle #12 1/6\n🟩🟩🟩🟩🟩');
  });

  test('shows X on a loss', () => {
    const guesses = Array(6).fill(scoreGuess('SLOTH', 'CRANE'));
    const lines = getShareString(guesses, false).split('\n');
    expect(lines[0]).toBe('Wordle X/6');
    expect(lines).toHaveLength(7);
    expect(lines.slice(1).every((line) => line === '⬜⬜⬜⬜⬜')).toBe(true);
  });
});
