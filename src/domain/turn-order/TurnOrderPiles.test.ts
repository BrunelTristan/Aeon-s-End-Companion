import { describe, expect, it } from 'vitest';
import { constantRandom, sequenceRandom } from '../../test/catalogFixtures';
import {
  currentTurn,
  currentTurnIndex,
  drawTurn,
  playingSeat,
  type DeckCard,
  type TurnOrder,
  type TurnOrderCard,
} from './TurnOrder';
import {
  canDiscard,
  discardCard,
  moveCard,
  returnCard,
  showCards,
  type DeckPlace,
} from './TurnOrderPiles';

const player = (seat: number): TurnOrderCard => ({ kind: 'player', seat });
const NEMESIS: TurnOrderCard = { kind: 'nemesis' };

/** Cards by number (N for the nemesis), followed by * when they were seen. */
const text = (cards: readonly DeckCard[]) =>
  cards
    .map((card) => (card.kind === 'player' ? String(card.seat + 1) : 'N') + (card.seen ? '*' : ''))
    .join(' ');
const piles = ({ deck, drawn }: TurnOrder) => [text(deck), text(drawn)];

/** Player 2 is playing. */
const ROUND: TurnOrder = {
  deck: [NEMESIS, player(0), player(2)],
  drawn: [player(3), NEMESIS, player(1)],
};
const back = (turnOrder: TurnOrder, index: number, place: DeckPlace) =>
  returnCard(turnOrder, index, place, constantRandom(0));

describe('TurnOrderPiles', () => {
  it('shows one card of the draw pile, or all of them', () => {
    expect(piles(showCards(ROUND, 1))).toEqual(['N 1* 3', '4 N 2']);
    expect(piles(showCards(ROUND, 'all'))).toEqual(['N* 1* 3*', '4 N 2']);
  });

  it('keeps the seen cards known when a turn is drawn, and forgets the drawn one was seen', () => {
    const next = drawTurn(showCards(ROUND, 'all'), constantRandom(0));
    expect(piles(next)).toEqual(['1* 3*', '4 N 2 N']);
  });

  it('forgets the seen cards when a new round shuffles them', () => {
    const over: TurnOrder = { deck: [], drawn: ROUND.drawn };
    expect(text(drawTurn(over, constantRandom(0)).deck)).not.toContain('*');
  });

  it.each([
    [0, 1, '1 N* 3'],
    [0, 2, '1 3 N*'],
    [2, 1, 'N* 3 1'],
    [0, -1, 'N* 1 3'],
    [2, 3, 'N* 1 3'],
    [5, 0, 'N* 1 3'],
  ])('moves the card at %i to %i', (from, to, expected) => {
    expect(text(moveCard(showCards(ROUND, 0), from, to).deck)).toBe(expected);
  });

  describe('discarding from the draw pile', () => {
    it('keeps the current turn', () => {
      const next = discardCard(showCards(ROUND, 0), 0);
      expect(piles(next)).toEqual(['1 3', '4 N N 2']);
      expect(playingSeat(next)).toBe(1);
    });

    it('is not possible before the first turn', () => {
      const start: TurnOrder = { deck: ROUND.deck, drawn: [] };
      expect(canDiscard(start)).toBe(false);
      expect(discardCard(start, 0)).toBe(start);
    });

    it('changes nothing for a card that does not exist', () => {
      expect(discardCard(ROUND, 3)).toBe(ROUND);
    });
  });

  describe('putting a discarded card back', () => {
    it('leaves it known on top or at the bottom', () => {
      expect(piles(back(ROUND, 0, 'top'))).toEqual(['4* N 1 3', 'N 2']);
      expect(piles(back(ROUND, 0, 'bottom'))).toEqual(['N 1 3 4*', 'N 2']);
    });

    it('hides every card once shuffled in', () => {
      const random = sequenceRandom(0, 0.9, 0);
      const next = returnCard(showCards(ROUND, 'all'), 1, 'shuffled', random);
      expect(piles(next)).toEqual(['1 N 3 N', '4 2']);
    });

    it('changes nothing for a card that does not exist', () => {
      expect(back(ROUND, 3, 'top')).toBe(ROUND);
    });

    it('goes on with the turn of a card put back, until the next one', () => {
      const next = back(ROUND, 2, 'bottom');
      expect(piles(next)).toEqual(['N 1 3 2*', '4 N']);
      expect(playingSeat(next)).toBe(1);
      expect(currentTurnIndex(next)).toBe(-1);

      const other = discardCard(next, 1);
      expect(piles(other)).toEqual(['N 3 2*', '4 N 1']);
      expect(playingSeat(other)).toBe(1);

      const drawn = drawTurn(other, constantRandom(0));
      expect(currentTurn(drawn)).toEqual(NEMESIS);
      expect(currentTurnIndex(drawn)).toBe(3);
    });

    it('is undone by discarding the card again', () => {
      const undone = discardCard(back(ROUND, 2, 'top'), 0);
      expect(piles(undone)).toEqual(piles(ROUND));
      expect(currentTurnIndex(undone)).toBe(2);
    });

    it('keeps the player chosen for a wild card', () => {
      const wild: TurnOrder = { deck: [], drawn: [{ kind: 'wild' }], wildSeat: 2 };
      expect(playingSeat(back(wild, 0, 'top'))).toBe(2);
    });
  });
});
