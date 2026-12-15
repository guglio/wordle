import { formatRemaining } from '../game/daily';

test('formatRemaining shows hh:mm:ss and never goes negative', () => {
  expect(formatRemaining(((5 * 60 + 7) * 60 + 9) * 1000 + 999)).toBe('05:07:09');
  expect(formatRemaining(0)).toBe('00:00:00');
  expect(formatRemaining(-5000)).toBe('00:00:00');
});
