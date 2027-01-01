import { render, screen, fireEvent, waitFor, waitForElementToBeRemoved, act } from '@testing-library/react';
import { test, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import CardDeck from './CardDeck';
import DeckArray from '../static/Deck-content';

const tarotContent = DeckArray();

test('draw a card from the deck', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  await waitFor(() => userEvent.click(screen.queryByLabelText('Draw card from Tarot Deck')));
  const cardInfo = screen.getAllByAltText(/info icon/i);

  expect(cardInfo).toBeTruthy();
});

test('draw 3 cards from the deck', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  // draw 3 cards
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));

  const spreadTitles = screen.getAllByRole('heading', { level: 2 });

  expect(spreadTitles).toHaveLength(3);
});

test('deck disabled after drawing 3 cards', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  // draw 3 cards
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));
  await waitFor(() => userEvent.click(screen.queryByLabelText(/from Tarot Deck/i)));

  const disabledDeck = await screen.findByLabelText(/Draw final card from Tarot Deck/i);

  expect(disabledDeck).toBeDisabled();
});

test('drawn card can be flipped over to view face', async () => {
  const { container } = render(<CardDeck tarotContent={tarotContent} />);

  await waitFor(() => userEvent.click(screen.queryByLabelText('Draw card from Tarot Deck')));

  const cardView = await screen.findByRole('button', { name: 'Reveal card' });
  await waitFor(() => userEvent.click(cardView));

  expect(container.querySelector('.flip-card-inner.show')).toBeTruthy();
});

test('open drawn card details modal', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  await waitFor(() => userEvent.click(screen.queryByLabelText('Draw card from Tarot Deck')));
  await waitFor(() => userEvent.click(screen.queryByTestId('info-modal-trigger')));

  const closeButton = await screen.findByRole('button', { name: 'Close' });

  expect(closeButton).toBeTruthy();
});

test('drawn card details modal closes', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  await waitFor(() => userEvent.click(screen.queryByLabelText('Draw card from Tarot Deck')));
  await waitFor(() => userEvent.click(screen.queryByTestId('info-modal-trigger')));

  await waitFor(() => screen.getByRole('button', { name: /close/i }));
  fireEvent.click(screen.getByRole('button', { name: /close/i }));
  await waitForElementToBeRemoved(() => screen.queryByRole('button', { name: /close/i }));

  expect(screen.queryByRole('button', { name: /close/i })).toBeNull();
});

test('deck is reset to shuffled and undrawn', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  await waitFor(() => userEvent.click(screen.queryByLabelText('Draw card from Tarot Deck')));
  const cardInfo = screen.findByRole('heading', { name: 'Past' });
  expect(cardInfo).toBeTruthy();

  const resetButton = screen.getByRole('button', { name: /Reset/i });

  await screen.findByRole('heading', { name: 'Past' });
  await userEvent.click(resetButton);

  expect(screen.queryByRole('heading', { name: 'Past' })).not.toBeInTheDocument();
});

test('switches spreads and keeps drawn cards', async () => {
  render(<CardDeck tarotContent={tarotContent} />);

  await userEvent.click(screen.getByRole('button', { name: 'Draw card from Tarot Deck' }));
  await userEvent.click(screen.getByRole('button', { name: 'Four Card' }));

  expect(screen.getByRole('button', { name: 'Four Card' })).toHaveFocus();
  expect(screen.queryByRole('heading', { name: 'Past' })).toBeNull();

  await userEvent.click(screen.getByRole('button', { name: 'Three Card' }));
  expect(screen.getByRole('heading', { name: 'Past' })).toBeInTheDocument();
});

const celticTitles = [
  'Present',
  'Challenge',
  'Foundation',
  'Recent Past',
  'Goal',
  'Near Future',
  'Self',
  'Environment',
  'Hopes and Fears',
  'Outcome'
];
const getCelticDeck = () => screen.getByRole('button', { name: /from Celtic Cross Tarot Deck/i });

test('celtic cross deals 10 unique cards into their positions, then disables and resets', async () => {
  const { container } = render(<CardDeck tarotContent={tarotContent} />);

  await userEvent.click(screen.getByRole('button', { name: 'Celtic Cross' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Celtic Cross Draw');
  for (let i = 0; i < 10; i++) await userEvent.click(getCelticDeck());

  celticTitles.forEach((title, index) => {
    const slot = container.querySelector(`.celtic-cross-spread .slot-${index + 1}`);
    expect(slot.querySelector('h2')).toHaveTextContent(title);
  });
  const cardIds = [...container.querySelectorAll('[id^="tarot-content-"]')].map((el) => el.id.split('_')[0]);
  expect(new Set(cardIds).size).toBe(10);
  expect(getCelticDeck()).toBeDisabled();

  await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
  expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
  expect(getCelticDeck()).toBeEnabled();
});

test('celtic cross animates the deck toward each position in turn', async () => {
  const { container } = render(<CardDeck tarotContent={tarotContent} />);

  await userEvent.click(screen.getByRole('button', { name: 'Celtic Cross' }));
  for (let i = 0; i < 10; i++) {
    // synchronous, so an earlier draw's timeout cannot clear the class first
    fireEvent.click(getCelticDeck());
    expect(container.querySelector('.celtic-cross-spread .draw-card-top')).toHaveClass(`draw-animation-${i}`);
  }
});

test('celtic cross cards can be flipped and keep their reading when switching spreads', async () => {
  const { container } = render(<CardDeck tarotContent={tarotContent} />);

  await userEvent.click(screen.getByRole('button', { name: 'Celtic Cross' }));
  await userEvent.click(getCelticDeck());
  await userEvent.click(getCelticDeck());

  const [, crossingCard] = screen.getAllByRole('button', { name: 'Reveal card' });
  await userEvent.click(crossingCard);
  expect(container.querySelector('.slot-2 .flip-card-inner')).toHaveClass('show');

  await userEvent.click(screen.getByRole('button', { name: 'Three Card' }));
  expect(screen.queryByRole('heading', { name: 'Challenge' })).toBeNull();

  await userEvent.click(screen.getByRole('button', { name: 'Celtic Cross' }));
  expect(screen.getByRole('heading', { name: 'Challenge' })).toBeInTheDocument();
});

test('celtic cross is disabled on narrow screens and restored when widened', async () => {
  let onChange;
  const query = {
    matches: false,
    addEventListener: (_, listener) => (onChange = listener),
    removeEventListener: () => {}
  };
  vi.stubGlobal('matchMedia', () => query);
  const resize = (isNarrow) =>
    act(() => {
      query.matches = isNarrow;
      onChange();
    });

  render(<CardDeck tarotContent={tarotContent} />);
  const toggle = screen.getByRole('button', { name: 'Celtic Cross' });
  await userEvent.click(toggle);
  await userEvent.click(getCelticDeck());

  resize(true);
  expect(toggle).toBeDisabled();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Three Card Draw');
  expect(screen.getByRole('button', { name: 'Three Card' })).toHaveAttribute('aria-pressed', 'true');

  resize(false);
  expect(toggle).toBeEnabled();
  expect(screen.getByRole('heading', { name: 'Present' })).toBeInTheDocument();

  vi.unstubAllGlobals();
});

test('tooltip explains the disabled celtic cross button on narrow screens', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));

  render(<CardDeck tarotContent={tarotContent} />);
  const trigger = screen.getByRole('button', { name: 'Why is Celtic Cross unavailable?' });
  expect(trigger).toHaveAccessibleDescription('Available on large screens only');

  await userEvent.click(trigger);
  expect(trigger.parentElement).toHaveClass('open');
  await userEvent.keyboard('{Escape}');
  expect(trigger.parentElement).not.toHaveClass('open');

  vi.unstubAllGlobals();
});

test('no tooltip is shown when celtic cross is available', () => {
  render(<CardDeck tarotContent={tarotContent} />);

  expect(screen.queryByRole('button', { name: /unavailable/i })).toBeNull();
});

test('four card spread draws in order, disables the deck and resets', async () => {
  render(<CardDeck tarotContent={tarotContent} />);
  const getDeck = () => screen.getByRole('button', { name: /from Four Card Tarot Deck/i });

  await userEvent.click(screen.getByRole('button', { name: 'Four Card' }));
  for (let i = 0; i < 4; i++) await userEvent.click(getDeck());

  const titles = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent);
  expect(titles).toEqual(['Situation', 'Challenge', 'Advice', 'Outcome']);
  expect(getDeck()).toBeDisabled();

  await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
  expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
});
