import { describe, expect, it } from 'vitest';
import {
  canDraw,
  canRefillHand,
  destroyMageCard,
  gainMageCard,
  drawMageCard,
  moveMageCard,
  refillHand,
  startMageCards,
  type MageCards,
} from './MageCards';

const cards: MageCards = {
  hand: ['Crystal', 'Spark', 'Crystal'],
  deck: ['Jade'],
  discarded: ['Ruby', 'Opal', 'Flare'],
  prepped: ['Ignite', 'Spark'],
};

describe('MageCards', () => {
  it('starts with the cards of the board, in its order', () => {
    const startingHand = ['Shard', 'Crystal', 'Crystal', 'Spark', 'Spark'];
    const startingDeck = ['Spark', 'Crystal', 'Crystal', 'Crystal', 'Crystal'];
    expect(startMageCards({ startingHand, startingDeck })).toEqual({
      hand: startingHand,
      deck: startingDeck,
      discarded: [],
      prepped: [],
    });
  });

  it('discards one copy of a card on top of the discard pile', () => {
    expect(moveMageCard(cards, 'discard', 0)).toEqual({
      ...cards,
      hand: ['Spark', 'Crystal'],
      discarded: ['Crystal', 'Ruby', 'Opal', 'Flare'],
    });
  });

  it('keeps a prepped spell out of the discard pile until it is cast', () => {
    const prepped = moveMageCard(cards, 'prep', 1);
    expect(prepped.hand).toEqual(['Crystal', 'Crystal']);
    expect(prepped.prepped).toEqual(['Ignite', 'Spark', 'Spark']);
    expect(prepped.discarded).toEqual(cards.discarded);

    const cast = moveMageCard(prepped, 'cast', 0);
    expect(cast.prepped).toEqual(['Spark', 'Spark']);
    expect(cast.discarded[0]).toBe('Ignite');
  });

  it('takes a discarded card back in hand', () => {
    const { hand, discarded } = moveMageCard(cards, 'takeBack', 1);
    expect(hand).toEqual(['Crystal', 'Spark', 'Crystal', 'Opal']);
    expect(discarded).toEqual(['Ruby', 'Flare']);
  });

  it('changes nothing without a card at the given place', () => {
    expect(moveMageCard(cards, 'discard', 3)).toBe(cards);
  });

  it('destroys one card in hand, in the discard pile or on top of the deck', () => {
    expect(destroyMageCard(cards, 'hand', 0)).toEqual({ ...cards, hand: ['Spark', 'Crystal'] });
    expect(destroyMageCard(cards, 'discarded', 1)).toEqual({
      ...cards,
      discarded: ['Ruby', 'Flare'],
    });
    const deck = ['Jade', 'Ruby'];
    expect(destroyMageCard({ ...cards, deck }, 'deck', 0)).toEqual({ ...cards, deck: ['Ruby'] });
  });

  it('destroys nothing without a card there, nor under the top of the deck', () => {
    expect(destroyMageCard(cards, 'hand', 3)).toBe(cards);
    const empty = { ...cards, deck: [] };
    expect(destroyMageCard(empty, 'deck', 0)).toBe(empty);
    const two = { ...cards, deck: ['Jade', 'Ruby'] };
    expect(destroyMageCard(two, 'deck', 1)).toBe(two);
  });

  it('gains a card on top of the discard pile or of the deck, or in hand', () => {
    const { hand, deck, discarded } = cards;
    expect(gainMageCard(cards, 'Jade', 'discarded')).toEqual({
      ...cards,
      discarded: ['Jade', ...discarded],
    });
    expect(gainMageCard(cards, 'Jade', 'deck')).toEqual({ ...cards, deck: ['Jade', ...deck] });
    expect(gainMageCard(cards, 'Jade', 'hand')).toEqual({ ...cards, hand: [...hand, 'Jade'] });
  });

  it('draws the next card, then the first card discarded once the deck is empty', () => {
    const once = drawMageCard(cards);
    expect(once.hand.at(-1)).toBe('Jade');
    expect(once.deck).toEqual([]);
    expect(once.discarded).toEqual(cards.discarded);

    const twice = drawMageCard(once);
    expect(twice.hand.at(-1)).toBe('Flare');
    expect(twice.deck).toEqual(['Opal', 'Ruby']);
    expect(twice.discarded).toEqual([]);
  });

  it('refills the hand to 5 cards, and no further', () => {
    const full = refillHand(cards);
    expect(full.hand).toEqual(['Crystal', 'Spark', 'Crystal', 'Jade', 'Flare']);
    expect(canRefillHand(full)).toBe(false);
    expect(refillHand(full)).toBe(full);
    const big = { ...cards, hand: Array<string>(7).fill('Crystal') };
    expect(refillHand(big)).toBe(big);
  });

  it('stops drawing when no card is left', () => {
    const few = { ...cards, deck: [], discarded: ['Ruby'] };
    const { hand } = refillHand(few);
    expect(hand).toHaveLength(4);
    const empty = { ...few, discarded: [] };
    expect(canDraw(empty)).toBe(false);
    expect(drawMageCard(empty)).toBe(empty);
    expect(refillHand(empty)).toBe(empty);
  });
});
