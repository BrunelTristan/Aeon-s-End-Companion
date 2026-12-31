import { describe, expect, it } from 'vitest';
import {
  constantRandom,
  fullCardPool,
  mage,
  nemesis,
  readyMadeCards,
} from '../../test/catalogFixtures';
import {
  drawGameSetup,
  drawMages,
  drawNemesis,
  redrawMage,
  redrawMarketPile,
  redrawNemesis,
  type DrawPool,
  type GameSetup,
} from './GameSetup';
import { DEFAULT_SETUP_CHOICES, withMage, withNemesis, withPlayerCount } from './SetupChoices';

const pool: DrawPool = {
  cards: fullCardPool(),
  mages: ['adelheim', 'brama', 'jian', 'kadir', 'mist'].map((id) => mage(id)),
  nemeses: [nemesis('rageborne', 3), nemesis('crooked-mask', 5), nemesis('blight-lord', 7)],
};

const draw = (choices = DEFAULT_SETUP_CHOICES, value = 0.5): GameSetup => {
  const result = drawGameSetup(pool, choices, constantRandom(value));
  if (!result.ok) throw new Error(`Draw failed: ${result.error.reason}`);
  return result.value;
};

describe('drawNemesis', () => {
  it('returns the chosen nemesis', () => {
    const result = drawNemesis(
      pool,
      withNemesis(DEFAULT_SETUP_CHOICES, 'blight-lord'),
      constantRandom(0),
    );
    expect(result.ok && result.value.id).toBe('blight-lord');
  });

  it('draws within the difficulty filter', () => {
    const hard = { ...DEFAULT_SETUP_CHOICES, difficulty: 'hard' as const };
    for (const value of [0, 0.5, 0.999]) {
      const result = drawNemesis(pool, hard, constantRandom(value));
      expect(result.ok && result.value.id).toBe('blight-lord');
    }
  });

  it('fails when no owned nemesis has that difficulty', () => {
    const medium = { ...DEFAULT_SETUP_CHOICES, difficulty: 'medium' as const };
    const easyOnly = { ...pool, nemeses: [nemesis('rageborne', 3)] };
    expect(drawNemesis(easyOnly, medium, constantRandom(0))).toEqual({
      ok: false,
      error: { reason: 'no-nemesis' },
    });
  });
});

describe('drawMages', () => {
  it('draws one different mage per player', () => {
    const four = withPlayerCount(DEFAULT_SETUP_CHOICES, 4);
    for (const value of [0, 0.5, 0.999]) {
      const result = drawMages(pool, four, constantRandom(value));
      expect(result.ok).toBe(true);
      if (result.ok) expect(new Set(result.value.map(({ id }) => id)).size).toBe(4);
    }
  });

  it('keeps chosen mages in their seat and never draws them for another seat', () => {
    const choices = withMage(withPlayerCount(DEFAULT_SETUP_CHOICES, 3), 1, 'mist');
    for (const value of [0, 0.5, 0.999]) {
      const result = drawMages(pool, choices, constantRandom(value));
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value[1]?.id).toBe('mist');
      expect(result.value.filter(({ id }) => id === 'mist')).toHaveLength(1);
    }
  });

  it('never seats two versions of the same character', () => {
    const versions = {
      ...pool,
      mages: [
        { ...mage('xaxos'), name: { en: 'Xaxos' } },
        { ...mage('xaxos-void'), name: { en: 'Xaxos' } },
        { ...mage('xaxos-abyss'), name: { en: 'Xaxos' } },
        mage('brama'),
      ],
    };
    const two = withPlayerCount(DEFAULT_SETUP_CHOICES, 2);
    for (const value of [0, 0.3, 0.6, 0.999]) {
      const result = drawMages(versions, two, constantRandom(value));
      expect(result.ok && result.value.map(({ name }) => name.en).sort()).toEqual([
        'Xaxos',
        'brama',
      ]);
    }
    const chosen = withMage(two, 0, 'xaxos-void');
    const result = drawMages(versions, chosen, constantRandom(0.5));
    expect(result.ok && result.value.map(({ id }) => id)).toEqual(['xaxos-void', 'brama']);
    expect(
      drawMages(versions, withPlayerCount(DEFAULT_SETUP_CHOICES, 3), constantRandom(0)),
    ).toEqual({
      ok: false,
      error: { reason: 'not-enough-mages', needed: 3, available: 4 },
    });
  });

  it('works for a solo game', () => {
    const solo = withPlayerCount(DEFAULT_SETUP_CHOICES, 1);
    const result = drawMages(pool, solo, constantRandom(0.5));
    expect(result.ok && result.value).toHaveLength(1);
  });

  it('fails when the collection has fewer mages than players', () => {
    const small = { ...pool, mages: [mage('brama'), mage('jian')] };
    expect(drawMages(small, withPlayerCount(DEFAULT_SETUP_CHOICES, 3), constantRandom(0))).toEqual({
      ok: false,
      error: { reason: 'not-enough-mages', needed: 3, available: 2 },
    });
  });
});

describe('drawGameSetup', () => {
  it('draws the market, the nemesis and the mages', () => {
    const setup = draw(withPlayerCount(DEFAULT_SETUP_CHOICES, 3));
    expect(setup.market).toHaveLength(9);
    expect(setup.mages).toHaveLength(3);
    expect(setup.nemesis).toBeDefined();
    expect(setup.choices.playerCount).toBe(3);
  });

  it('fails for an empty collection', () => {
    expect(
      drawGameSetup(
        { cards: [], mages: [], nemeses: [] },
        DEFAULT_SETUP_CHOICES,
        constantRandom(0),
      ),
    ).toEqual({
      ok: false,
      error: { reason: 'empty-collection' },
    });
  });

  it('lays out a ready-made market as it is, banned cards included', () => {
    const cards = readyMadeCards('legacy:tutorial');
    const owned = {
      ...pool,
      cards: [...fullCardPool(), ...cards],
      bannedIds: new Set(['GravityNode']),
    };
    const choices = { ...DEFAULT_SETUP_CHOICES, presetId: 'legacy:tutorial' };
    const result = drawGameSetup(owned, choices, constantRandom(0.5));
    expect(result.ok && result.value.market.map(({ card }) => card)).toEqual(cards);
  });

  it('passes on a market failure', () => {
    const gemsOnly = { ...pool, cards: fullCardPool().filter(({ type }) => type === 'gem') };
    const result = drawGameSetup(gemsOnly, DEFAULT_SETUP_CHOICES, constantRandom(0));
    expect(!result.ok && result.error.reason).toBe('market');
  });

  it('passes on nemesis and mage failures', () => {
    expect(
      drawGameSetup({ ...pool, nemeses: [] }, DEFAULT_SETUP_CHOICES, constantRandom(0)),
    ).toEqual({
      ok: false,
      error: { reason: 'no-nemesis' },
    });
    const result = drawGameSetup({ ...pool, mages: [] }, DEFAULT_SETUP_CHOICES, constantRandom(0));
    expect(!result.ok && result.error.reason).toBe('not-enough-mages');
  });
});

describe('re-draws', () => {
  it('draws another nemesis within the filter', () => {
    const setup = draw();
    for (const value of [0, 0.5, 0.999]) {
      const result = redrawNemesis(setup, pool, constantRandom(value));
      expect(result.ok && result.value.nemesis.id).not.toBe(setup.nemesis.id);
    }
  });

  it('fails when the filter leaves no other nemesis', () => {
    const setup = draw({ ...DEFAULT_SETUP_CHOICES, difficulty: 'hard' });
    expect(redrawNemesis(setup, pool, constantRandom(0))).toEqual({
      ok: false,
      error: { reason: 'no-other-nemesis' },
    });
  });

  it('gives a player a mage nobody else plays', () => {
    const setup = draw(withPlayerCount(DEFAULT_SETUP_CHOICES, 4));
    const result = redrawMage(setup, 2, pool, constantRandom(0.5));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.mages[2]?.id).not.toBe(setup.mages[2]?.id);
    expect(new Set(result.value.mages.map(({ id }) => id)).size).toBe(4);
    expect(result.value.mages.filter((_, seat) => seat !== 2)).toEqual(
      setup.mages.filter((_, seat) => seat !== 2),
    );
  });

  it('does not give a player another version of a character at the table', () => {
    const versions = {
      ...pool,
      mages: [
        mage('brama'),
        { ...mage('xaxos'), name: { en: 'Xaxos' } },
        { ...mage('xaxos-void'), name: { en: 'Xaxos' } },
      ],
    };
    const setup = drawGameSetup(
      versions,
      withMage(withMage(DEFAULT_SETUP_CHOICES, 0, 'brama'), 1, 'xaxos'),
      constantRandom(0),
    );
    if (!setup.ok) throw new Error('Test setup failed');
    expect(redrawMage(setup.value, 0, versions, constantRandom(0))).toEqual({
      ok: false,
      error: { reason: 'no-other-mage' },
    });
  });

  it('fails when every owned mage is already at the table', () => {
    const small = { ...pool, mages: pool.mages.slice(0, 2) };
    const result = drawGameSetup(small, DEFAULT_SETUP_CHOICES, constantRandom(0));
    if (!result.ok) throw new Error('Test setup failed');
    expect(redrawMage(result.value, 0, small, constantRandom(0))).toEqual({
      ok: false,
      error: { reason: 'no-other-mage' },
    });
    expect(() => redrawMage(result.value, 5, small, constantRandom(0))).toThrow(RangeError);
  });

  it('replaces one market pile', () => {
    const setup = draw();
    const result = redrawMarketPile(setup, 0, pool.cards, constantRandom(0.5));
    expect(result.ok && result.value.market[0]?.card.id).not.toBe(setup.market[0]?.card.id);
  });

  it('reports a market pile that cannot change', () => {
    const setup = draw();
    const result = redrawMarketPile(
      setup,
      0,
      setup.market.map(({ card }) => card),
      constantRandom(0),
    );
    expect(!result.ok && result.error).toEqual({
      reason: 'market',
      market: { reason: 'no-other-card', slot: setup.market[0]?.slot },
    });
  });
});
