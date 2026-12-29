import { describe, expect, it } from 'vitest';
import type { HiddenCard } from '@domain/battle/NemesisPlay';
import { visibleDeck } from './visibleDeck';

/** One letter per card: "s" for a card already seen, "h" for a hidden one. */
const deck = (cards: string): HiddenCard[] =>
  [...cards].map((letter, index) => ({
    cardId: String(index),
    type: 'attack',
    tier: 1,
    life: null,
    shield: 0,
    tokens: null,
    seen: letter === 's',
  }));

/** The place of each card with its actions, and the number of cards hidden between them. */
const lines = (cards: string) =>
  visibleDeck(deck(cards)).map((entry) => {
    if (!('card' in entry)) return `... ${String(entry.hidden)}`;
    const { index, canShow, canMoveUp, canMoveDown } = entry.card;
    const actions = [canShow && 'show', canMoveUp && 'up', canMoveDown && 'down'];
    return [index, ...actions.filter(Boolean)].join(' ');
  });

describe('visibleDeck', () => {
  it('shows the next two cards and the last one', () => {
    expect(lines('hhhhhs')).toEqual(['0 show', '1 show', '... 3', '5']);
  });

  it('lets the cards already seen on top change places', () => {
    expect(lines('shhhh')).toEqual(['0', '1 show', '... 2', '4']);
    expect(lines('sshhh')).toEqual(['0 down', '1 up', '... 2', '4']);
    expect(lines('ssshhh')).toEqual(['0 down', '1 up down', '2 up', '... 2', '5']);
  });

  it('hides nothing in a short deck', () => {
    expect(lines('')).toEqual([]);
    expect(lines('h')).toEqual(['0 show']);
    expect(lines('hh')).toEqual(['0 show', '1 show']);
    expect(lines('hhh')).toEqual(['0 show', '1 show', '2']);
    expect(lines('ss')).toEqual(['0 down', '1 up']);
  });
});
