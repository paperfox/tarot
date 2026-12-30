import { render, screen, fireEvent, waitFor, waitForElementToBeRemoved } from '@testing-library/react';
import { test, expect } from 'vitest';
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
