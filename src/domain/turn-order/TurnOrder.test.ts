import { describe, expect, it } from 'vitest';
import type { PlayerCount } from '@domain/setup/SetupChoices';
import { constantRandom, sequenceRandom } from '../../test/catalogFixtures';
import {
  awaitsPlayer,
  choosePlayer,
  createTurnOrder,
  currentTurn,
  drawTurn,
  playingSeat,
  type TurnOrder,
  type TurnOrderCard,
} from './TurnOrder';

const label = (card: TurnOrderCard) =>
  card.kind === 'player' ? String(card.seat + 1) : card.kind === 'wild' ? 'W' : 'N';
const labels = (cards: readonly TurnOrderCard[]) => cards.map(label).sort().join('');

const drawMany = (turnOrder: TurnOrder, count: number) =>
  Array.from({ length: count }).reduce<TurnOrder>(
    (current) => drawTurn(current, constantRandom(0.3)),
    turnOrder,
  );

describe('TurnOrder', () => {
  it.each<[PlayerCount, string]>([
    [1, '111NN'],
    [2, '1122NN'],
    [3, '123NNW'],
    [4, '1234NN'],
  ])('builds the official deck for %i player(s)', (playerCount, expected) => {
    const turnOrder = createTurnOrder(playerCount, constantRandom(0.5));
    expect(labels(turnOrder.deck)).toBe(expected);
    expect(turnOrder.drawn).toEqual([]);
  });

  it('shuffles the deck', () => {
    const kept = createTurnOrder(4, constantRandom(0.999));
    const shuffled = createTurnOrder(4, sequenceRandom(0.1, 0.7, 0.4));
    expect(shuffled.deck).not.toEqual(kept.deck);
  });

  it('has no current turn before the first draw', () => {
    expect(currentTurn(createTurnOrder(2, constantRandom(0.5)))).toBeNull();
  });

  it('draws the cards in deck order and keeps the history of the round', () => {
    const start = createTurnOrder(4, constantRandom(0.5));
    const afterTwo = drawMany(start, 2);
    expect(afterTwo.drawn).toEqual(start.deck.slice(0, 2));
    expect(afterTwo.deck).toEqual(start.deck.slice(2));
    expect(currentTurn(afterTwo)).toEqual(start.deck[1]);
  });

  it('shuffles every card again when the round is over', () => {
    const roundOver = drawMany(createTurnOrder(3, constantRandom(0.5)), 6);
    expect(roundOver.deck).toEqual([]);

    const newRound = drawTurn(roundOver, constantRandom(0));
    expect(newRound.drawn).toHaveLength(1);
    expect(newRound.deck).toHaveLength(5);
    expect(labels([...newRound.drawn, ...newRound.deck])).toBe('123NNW');
    expect([...newRound.drawn, ...newRound.deck]).not.toEqual(roundOver.drawn);
  });

  describe('who plays', () => {
    const WILD: TurnOrder = {
      deck: [{ kind: 'wild' }],
      drawn: [{ kind: 'player', seat: 1 }, { kind: 'wild' }],
    };

    it('is the player on the card, and nobody for the nemesis or before the first turn', () => {
      expect(playingSeat({ deck: [], drawn: [{ kind: 'player', seat: 2 }] })).toBe(2);
      expect(playingSeat({ deck: [], drawn: [{ kind: 'nemesis' }] })).toBeNull();
      expect(playingSeat({ deck: [], drawn: [] })).toBeNull();
    });

    it('is the first player chosen for a wild card', () => {
      expect(playingSeat(WILD)).toBeNull();
      expect(awaitsPlayer(WILD)).toBe(true);
      const chosen = choosePlayer(WILD, 0);
      expect(playingSeat(chosen)).toBe(0);
      expect(awaitsPlayer(chosen)).toBe(false);
      expect(choosePlayer(chosen, 2)).toBe(chosen);
    });

    it('is only chosen for a wild card', () => {
      const turn: TurnOrder = { deck: [], drawn: [{ kind: 'nemesis' }] };
      expect(choosePlayer(turn, 0)).toBe(turn);
    });

    it('is chosen again for the next wild card', () => {
      const next = drawTurn(choosePlayer(WILD, 0), constantRandom(0));
      expect(awaitsPlayer(next)).toBe(true);
    });
  });

  it('refuses to draw from a turn order without cards', () => {
    expect(() => drawTurn({ deck: [], drawn: [] }, constantRandom(0))).toThrow(RangeError);
  });
});
