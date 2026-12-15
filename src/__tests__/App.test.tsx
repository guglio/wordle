import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';

const typeWord = (word: string) => {
  act(() => {
    for (const key of word) fireEvent.keyDown(window, { key });
    fireEvent.keyDown(window, { key: 'Enter' });
  });
};

const row = (n: number) => screen.getByRole('group', { name: `Guess ${n}` });
const rowLetters = (n: number) =>
  within(row(n)).getAllByRole('img').map((tile) => tile.textContent);

describe('App', () => {
  beforeEach(() => localStorage.clear());

  test('renders an empty board and keyboard without a modal', () => {
    render(<App practiceSolution='CRANE' />);
    expect(screen.getByRole('heading', { name: /wordle/i })).toBeInTheDocument();
    for (let n = 1; n <= 6; n++) {
      expect(rowLetters(n)).toEqual(['', '', '', '', '']);
    }
    expect(screen.getByRole('group', { name: 'Keyboard' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('typing with the on-screen keyboard fills the current row', () => {
    render(<App practiceSolution='CRANE' />);
    const keyboard = screen.getByRole('group', { name: 'Keyboard' });
    for (const key of ['C', 'R', 'A']) {
      fireEvent.click(within(keyboard).getByRole('button', { name: key }));
    }
    fireEvent.click(within(keyboard).getByRole('button', { name: 'Backspace' }));
    expect(rowLetters(1)).toEqual(['C', 'R', '', '', '']);
  });

  test('colours tiles and keys after a guess', () => {
    render(<App practiceSolution='CRANE' />);
    typeWord('SLATE');
    expect(screen.getByRole('img', { name: 'A, correct' })).toBeInTheDocument();
    const keyboard = screen.getByRole('group', { name: 'Keyboard' });
    expect(within(keyboard).getByRole('button', { name: 'A' })).toHaveClass('green');
    expect(within(keyboard).getByRole('button', { name: 'S' })).toHaveClass('grey');
    expect(within(keyboard).getByRole('button', { name: 'Q' })).toHaveClass('unused');
  });

  test('rejects an unknown word with a message', () => {
    render(<App practiceSolution='CRANE' />);
    typeWord('QWERT');
    expect(screen.getByRole('status')).toHaveTextContent('Not in word list');
    expect(row(1)).toHaveClass('invalid');
    expect(rowLetters(2)).toEqual(['', '', '', '', '']);
  });

  test('winning opens the result dialog with the share text', () => {
    render(<App practiceSolution='CRANE' />);
    typeWord('SLATE');
    typeWord('CRANE');
    const dialog = screen.getByRole('dialog', { name: /congratulations/i });
    expect(dialog).toHaveTextContent('Wordle 2/6');
  });

  test('losing reveals the word', () => {
    render(<App practiceSolution='CRANE' />);
    for (let i = 0; i < 6; i++) typeWord('SLATE');
    const dialog = screen.getByRole('dialog', { name: /game over/i });
    expect(dialog).toHaveTextContent('Word was CRANE');
    expect(dialog).toHaveTextContent('Wordle X/6');
  });

  test('the result stays reachable after closing the dialog', () => {
    render(<App practiceSolution='CRANE' />);
    typeWord('CRANE');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'See result' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(screen.getByRole('button', { name: 'New game' }));
    expect(rowLetters(1)).toEqual(['', '', '', '', '']);
  });

  test('Play Again starts a new game and the next result still shows', () => {
    render(<App practiceSolution='CRANE' />);
    typeWord('CRANE');
    fireEvent.click(screen.getByRole('button', { name: /play again/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(rowLetters(1)).toEqual(['', '', '', '', '']);

    for (let i = 0; i < 6; i++) typeWord('XYLEM');
    // XYLEM is never an answer, so the second game is lost.
    expect(screen.getByRole('dialog', { name: /game over/i })).toBeInTheDocument();
  });

  test('Share copies the result and confirms with a message', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<App practiceSolution='CRANE' />);
    typeWord('CRANE');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    });
    expect(writeText).toHaveBeenCalledWith('Wordle 1/6\n🟩🟩🟩🟩🟩');
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
  });

  test('colour-blind mode is toggled and remembered', () => {
    const { container, unmount } = render(<App practiceSolution='CRANE' />);
    fireEvent.click(screen.getByRole('checkbox', { name: /colour-blind/i }));
    expect(container.firstChild).toHaveClass('high-contrast');
    unmount();

    const second = render(<App practiceSolution='CRANE' />);
    expect(second.container.firstChild).toHaveClass('high-contrast');
  });

  describe('daily mode', () => {
    // Puzzle #1 (15 Dec 2026) is GRAPE, #2 is RIVER.
    const day1 = () => new Date(2026, 11, 15, 12, 0);
    const day2 = () => new Date(2026, 11, 16, 12, 0);

    test('opens on the daily puzzle', () => {
      render(<App practiceSolution={undefined} now={day1} />);
      expect(screen.getByRole('button', { name: 'Daily #1' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Practice' })).toHaveAttribute('aria-pressed', 'false');
    });

    test('solving it shows the numbered share text, a countdown and a way to practice', () => {
      render(<App practiceSolution={undefined} now={day1} />);
      typeWord('GRAPE');
      const dialog = screen.getByRole('dialog', { name: /congratulations/i });
      expect(dialog).toHaveTextContent('Wordle #1 1/6');
      expect(dialog).toHaveTextContent(/Next word in \d\d:\d\d:\d\d/);
      expect(within(dialog).queryByRole('button', { name: /play again/i })).toBeNull();

      fireEvent.click(within(dialog).getByRole('button', { name: 'Practice' }));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('button', { name: 'Practice' })).toHaveAttribute('aria-pressed', 'true');
      expect(rowLetters(1)).toEqual(['', '', '', '', '']);
    });

    test('progress survives a reload', () => {
      const first = render(<App practiceSolution={undefined} now={day1} />);
      typeWord('SLATE');
      first.unmount();

      render(<App practiceSolution={undefined} now={day1} />);
      expect(rowLetters(1)).toEqual(['S', 'L', 'A', 'T', 'E']);
      expect(rowLetters(2)).toEqual(['', '', '', '', '']);
    });

    test('a finished puzzle cannot be replayed after a reload', () => {
      const first = render(<App practiceSolution={undefined} now={day1} />);
      typeWord('GRAPE');
      first.unmount();

      render(<App practiceSolution={undefined} now={day1} />);
      expect(screen.getByRole('dialog', { name: /congratulations/i })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      typeWord('SLATE');
      expect(rowLetters(2)).toEqual(['', '', '', '', '']);
    });

    test('the next day brings a new puzzle', () => {
      const first = render(<App practiceSolution={undefined} now={day1} />);
      typeWord('GRAPE');
      first.unmount();

      render(<App practiceSolution={undefined} now={day2} />);
      expect(screen.getByRole('button', { name: 'Daily #2' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).toBeNull();
      typeWord('RIVER');
      expect(screen.getByRole('dialog')).toHaveTextContent('Wordle #2 1/6');
    });

    test('practice games do not touch the daily game', () => {
      render(<App practiceSolution={undefined} now={day1} />);
      typeWord('SLATE');
      fireEvent.click(screen.getByRole('button', { name: 'Practice' }));
      expect(rowLetters(1)).toEqual(['', '', '', '', '']);
      typeWord('CRANE');

      fireEvent.click(screen.getByRole('button', { name: 'Daily #1' }));
      expect(rowLetters(1)).toEqual(['S', 'L', 'A', 'T', 'E']);
      expect(rowLetters(2)).toEqual(['', '', '', '', '']);
    });
  });
});
