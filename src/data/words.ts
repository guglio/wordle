// allowed-words.txt holds every 5-letter entry of the `word-list` package
// (MIT, © Sindre Sorhus — see allowed-words.LICENSE).
import allowedRaw from './allowed-words.txt?raw';
import { ANSWERS } from './answers';

export { ANSWERS };

export const ALLOWED_WORDS: ReadonlySet<string> = new Set([
  ...allowedRaw
    .split('\n')
    .map((word) => word.trim().toUpperCase())
    .filter(Boolean),
  ...ANSWERS,
]);

export const isAllowedWord = (word: string) => ALLOWED_WORDS.has(word);
