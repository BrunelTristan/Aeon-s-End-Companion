import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { moveDeckCard } from '@domain/battle/NemesisDeckMoves';
import { createNemesisPlay, discardTopCard } from '@domain/battle/NemesisPlay';
import { nemesisCard } from '../../../test/catalogFixtures';
import { NemesisDeckBar } from './NemesisDeckBar';

describe('NemesisDeckBar', () => {
  it('empties the own place of a tier III card drawn during tier I', () => {
    const cards = ([1, 1, 2, 2, 3, 3] as const).map((tier, n) => nemesisCard(String(n), { tier }));
    let play = discardTopCard(createNemesisPlay(cards));
    play = moveDeckCard(play, play.deck.length - 1, 0);
    play = discardTopCard(discardTopCard(discardTopCard(play)));

    render(<NemesisDeckBar play={play} />);
    const bar = screen.getByRole('img', { name: 'Nemesis deck: tier 2, 2 cards left' });
    const tiers = within(bar)
      .getAllByText(/^I+$/)
      .map((name) => {
        const badge = name.parentElement;
        const ticks = [...(badge?.parentElement?.children ?? [])].slice(1);
        return {
          name: name.textContent,
          current: badge?.classList.contains('bg-rose-300'),
          filled: ticks.map((tick) => tick.classList.contains('border-transparent')),
        };
      });
    expect(tiers).toEqual([
      { name: 'I', current: false, filled: [false, false] },
      { name: 'II', current: true, filled: [false, true] },
      { name: 'III', current: false, filled: [true, false] },
    ]);
  });
});
