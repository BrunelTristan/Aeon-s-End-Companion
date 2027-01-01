import { describe, expect, it } from 'vitest';
import {
  castSpell,
  canDraw,
  canRefillHand,
  destroyMageCard,
  discardPrepped,
  gainMageCard,
  drawMageCard,
  moveMageCard,
  prepSpell,
  readyNextCards,
  refillHand,
  shuffleDiscardedIn,
  startMageCards,
  type MageCards,
} from './MageCards';

const cards: MageCards = {
  hand: ['Crystal', 'Spark', 'Crystal'],
  deck: ['Jade'],
  discarded: ['Ruby', 'Opal', 'Flare'],
  prepped: [
    { cardId: 'Ignite', breaches: [0] },
    { cardId: 'Spark', breaches: [2] },
  ],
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
    const prepped = prepSpell(cards, 1, [0]);
    expect(prepped.hand).toEqual(['Crystal', 'Crystal']);
    expect(prepped.prepped).toEqual([...cards.prepped, { cardId: 'Spark', breaches: [0] }]);
    expect(prepped.discarded).toEqual(cards.discarded);

    const cast = castSpell(prepped, 0);
    expect(cast.prepped).toEqual(prepped.prepped.slice(1));
    expect(cast.discarded).toEqual(['Ignite', ...cards.discarded]);
  });

  it('discards every spell of one breach at once', () => {
    const two = prepSpell(cards, 1, [0]);
    expect(discardPrepped(two, 0)).toEqual({
      ...two,
      prepped: [{ cardId: 'Spark', breaches: [2] }],
      discarded: ['Spark', 'Ignite', ...cards.discarded],
    });
    expect(discardPrepped(cards, 1)).toBe(cards);
  });

  it('discards a spell over two breaches once, when either of them is destroyed', () => {
    const over = prepSpell({ ...cards, prepped: [] }, 1, [1, 2]);
    expect(over.prepped).toEqual([{ cardId: 'Spark', breaches: [1, 2] }]);
    expect(discardPrepped(over, 0)).toBe(over);
    for (const breach of [1, 2]) {
      expect(discardPrepped(over, breach)).toMatchObject({
        prepped: [],
        discarded: ['Spark', ...cards.discarded],
      });
    }
  });

  it('preps and casts nothing without such a card', () => {
    expect(prepSpell(cards, 3, [0])).toBe(cards);
    expect(castSpell(cards, 2)).toBe(cards);
  });

  it('takes a discarded card back in hand', () => {
    const { hand, discarded } = moveMageCard(cards, 'takeBack', 1);
    expect(hand).toEqual(['Crystal', 'Spark', 'Crystal', 'Opal']);
    expect(discarded).toEqual(['Ruby', 'Flare']);
  });

  it('changes nothing without a card at the given place', () => {
    expect(moveMageCard(cards, 'discard', 3)).toBe(cards);
  });

  it('destroys one card in hand, in the discard pile or in the deck', () => {
    expect(destroyMageCard(cards, 'hand', 0)).toEqual({ ...cards, hand: ['Spark', 'Crystal'] });
    expect(destroyMageCard(cards, 'discarded', 1)).toEqual({
      ...cards,
      discarded: ['Ruby', 'Flare'],
    });
    const deck = ['Jade', 'Ruby'];
    expect(destroyMageCard({ ...cards, deck }, 'deck', 0)).toEqual({ ...cards, deck: ['Ruby'] });
    expect(destroyMageCard({ ...cards, deck }, 'deck', 1)).toEqual({ ...cards, deck: ['Jade'] });
  });

  it('discards a card of the deck, on top of the discard pile', () => {
    const deck = ['Jade', 'Topaz', 'Onyx'];
    expect(moveMageCard({ ...cards, deck }, 'discardFromDeck', 1)).toEqual({
      ...cards,
      deck: ['Jade', 'Onyx'],
      discarded: ['Topaz', ...cards.discarded],
    });
    const empty = { ...cards, deck: [] };
    expect(moveMageCard(empty, 'discardFromDeck', 0)).toBe(empty);
  });

  it('puts the discard pile under the deck, turned over, only when cards are missing', () => {
    expect(readyNextCards(cards, 1)).toBe(cards);
    expect(readyNextCards(cards, 2)).toEqual({
      ...cards,
      deck: ['Jade', 'Flare', 'Opal', 'Ruby'],
      discarded: [],
    });
    const noDiscard = { ...cards, discarded: [] };
    expect(readyNextCards(noDiscard, 2)).toBe(noDiscard);
  });

  it('destroys nothing without a card there', () => {
    expect(destroyMageCard(cards, 'hand', 3)).toBe(cards);
    const empty = { ...cards, deck: [] };
    expect(destroyMageCard(empty, 'deck', 0)).toBe(empty);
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

  it('shuffles the discard pile and the deck together, and nothing else', () => {
    // The lowest number always picks the first card left.
    const shuffled = shuffleDiscardedIn(cards, { next: () => 0 });
    expect(shuffled).toEqual({ ...cards, deck: expect.any(Array) as string[], discarded: [] });
    expect(shuffled.deck).not.toEqual([...cards.deck, ...cards.discarded]);
    expect(shuffled.deck.toSorted()).toEqual(['Flare', 'Jade', 'Opal', 'Ruby']);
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
