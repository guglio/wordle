import {
  createGame,
  gameReducer,
  restoreGame,
  type GameAction,
  type GameState,
} from '../game/reducer';

const run = (state: GameState, ...actions: GameAction[]) =>
  actions.reduce(gameReducer, state);

const typeWord = (word: string): GameAction[] => [
  ...word.split('').map((letter): GameAction => ({ type: 'ADD_LETTER', letter })),
  { type: 'SUBMIT' },
];

describe('gameReducer', () => {
  test('adds upper-cased letters up to the word length', () => {
    const state = run(
      createGame('CRANE'),
      ...'abcdef'.split('').map((letter): GameAction => ({ type: 'ADD_LETTER', letter })),
    );
    expect(state.draft).toBe('ABCDE');
  });

  test('removes the last letter, and does nothing on an empty draft', () => {
    const state = run(
      createGame('CRANE'),
      { type: 'ADD_LETTER', letter: 'A' },
      { type: 'REMOVE_LETTER' },
      { type: 'REMOVE_LETTER' },
    );
    expect(state.draft).toBe('');
  });

  test('refuses a short guess with a notice', () => {
    const state = run(createGame('CRANE'), ...typeWord('CRA'));
    expect(state.guesses).toHaveLength(0);
    expect(state.draft).toBe('CRA');
    expect(state.notice?.text).toBe('Not enough letters');
  });

  test('refuses an unknown word with a notice', () => {
    const state = run(createGame('CRANE'), ...typeWord('QWERT'));
    expect(state.guesses).toHaveLength(0);
    expect(state.notice?.text).toBe('Not in word list');
  });

  test('scores a valid guess and moves to the next row', () => {
    const state = run(createGame('CRANE'), ...typeWord('SLATE'));
    expect(state.guesses).toHaveLength(1);
    expect(state.guesses[0].map((l) => l.status)).toEqual([
      'GREY', 'GREY', 'GREEN', 'GREY', 'GREEN',
    ]);
    expect(state.draft).toBe('');
    expect(state.status).toBe('playing');
  });

  test('a valid guess clears any notice', () => {
    const rejected = run(createGame('CRANE'), ...typeWord('QWERT'));
    expect(rejected.notice).not.toBeNull();
    const next = run(
      rejected,
      ...Array<GameAction>(5).fill({ type: 'REMOVE_LETTER' }),
      ...typeWord('SLATE'),
    );
    expect(next.notice).toBeNull();
  });

  test('wins on the correct word and then ignores input', () => {
    const won = run(createGame('CRANE'), ...typeWord('CRANE'));
    expect(won.status).toBe('won');
    const after = run(won, { type: 'ADD_LETTER', letter: 'A' }, { type: 'SUBMIT' });
    expect(after).toBe(won);
  });

  test('wins on the last row', () => {
    const state = run(
      createGame('CRANE'),
      ...Array(5).fill(null).flatMap(() => typeWord('SLATE')),
      ...typeWord('CRANE'),
    );
    expect(state.status).toBe('won');
    expect(state.guesses).toHaveLength(6);
  });

  test('loses after six wrong guesses', () => {
    const state = run(
      createGame('CRANE'),
      ...Array(6).fill(null).flatMap(() => typeWord('SLATE')),
    );
    expect(state.status).toBe('lost');
    expect(state.guesses).toHaveLength(6);
  });

  test('reset starts a fresh game with the given solution', () => {
    const played = run(createGame('CRANE'), ...typeWord('SLATE'));
    expect(gameReducer(played, { type: 'RESET', solution: 'TRACE' })).toEqual(
      createGame('TRACE'),
    );
  });
});

describe('restoreGame', () => {
  test('replays saved words in order', () => {
    const state = restoreGame('CRANE', ['SLATE', 'TRACE']);
    expect(state.guesses.map((row) => row.map((l) => l.letter).join(''))).toEqual([
      'SLATE',
      'TRACE',
    ]);
    expect(state.status).toBe('playing');
    expect(state.draft).toBe('');
  });

  test('restores a finished game', () => {
    expect(restoreGame('CRANE', ['SLATE', 'CRANE']).status).toBe('won');
    expect(restoreGame('CRANE', Array(6).fill('SLATE')).status).toBe('lost');
  });

  test('skips invalid words and anything after the game ended', () => {
    const state = restoreGame('CRANE', ['QWERT', 'crane', 'SLATE']);
    expect(state.guesses).toHaveLength(1);
    expect(state.status).toBe('won');
    expect(state.notice).toBeNull();
  });
});
