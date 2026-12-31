import { describe, expect, it } from 'vitest';
import { card } from '../../test/catalogFixtures';
import {
  findReadyMadeMarket,
  READY_MADE_MARKETS,
  readyMadePiles,
  type ReadyMadeMarket,
} from './readyMadeMarkets';

describe('READY_MADE_MARKETS', () => {
  it('has one tutorial per box, and the other suggestions of the first two boxes', () => {
    expect(READY_MADE_MARKETS.map(({ id }) => id)).toEqual([
      'aeons-end:tutorial',
      'aeons-end:deck-destruction',
      'aeons-end:free-charges',
      'war-eternal:tutorial',
      'war-eternal:deck-destruction',
      'war-eternal:reuse-spells',
      'legacy:tutorial',
      'the-new-age:tutorial',
      'outcasts:tutorial',
      'the-descent:tutorial',
      'beyond-the-breach:tutorial',
    ]);
  });

  it('always has nine different cards', () => {
    for (const { cardIds } of READY_MADE_MARKETS) expect(new Set(cardIds).size).toBe(9);
  });

  it('is found by its id', () => {
    expect(findReadyMadeMarket('war-eternal:tutorial')?.nemesisId).toBe('UmbraTitan');
    expect(findReadyMadeMarket('random')).toBeUndefined();
  });
});

describe('readyMadePiles', () => {
  const market: ReadyMadeMarket = {
    id: 'box:tutorial',
    expansionId: 'box',
    name: 'tutorial',
    cardIds: ['jade', 'orb'],
  };
  const jade = card('jade', 'gem', 2);
  const orb = card('orb', 'relic', 4);

  it('lays out its cards in order; a pile can be drawn again among the cards of its type', () => {
    expect(readyMadePiles(market, [orb, card('ruby', 'gem', 4), jade])).toEqual([
      { slot: { type: 'gem', cost: { kind: 'any' } }, card: jade },
      { slot: { type: 'relic', cost: { kind: 'any' } }, card: orb },
    ]);
  });

  it('is not available when a card is not owned', () => {
    expect(readyMadePiles(market, [jade])).toBeNull();
  });
});
