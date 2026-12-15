import { render, screen } from '@testing-library/react';
import { GuessRow } from '../Components/GuessRow/GuessRow';
import type { BoardRow } from '../game/types';

describe('GuessRow component', () => {
  const letters: BoardRow = [
    { letter: 'A', status: 'GREEN' },
    { letter: 'B', status: 'YELLOW' },
    { letter: 'C', status: 'GREY' },
    { letter: 'D', status: 'EMPTY' },
    { letter: '', status: 'EMPTY' },
  ];

  test('renders one tile per letter with a status class', () => {
    const { container } = render(<GuessRow letters={letters} rowNumber={1} />);
    const tiles = Array.from(container.querySelectorAll('span.letter'));
    expect(tiles.map((t) => t.textContent)).toEqual(['A', 'B', 'C', 'D', '']);
    expect(tiles.map((t) => t.classList[1])).toEqual([
      'green', 'yellow', 'grey', 'empty', 'empty',
    ]);
  });

  test('labels the row and its tiles for screen readers', () => {
    render(<GuessRow letters={letters} rowNumber={3} />);
    expect(screen.getByRole('group', { name: 'Guess 3' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'A, correct' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'B, in the word, wrong spot' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'C, not in the word' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'D' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'empty' })).toBeInTheDocument();
  });

  test('adds the shake class when invalid', () => {
    const { container } = render(<GuessRow letters={letters} rowNumber={1} invalid />);
    expect(container.querySelector('.guess')).toHaveClass('invalid');
  });
});
