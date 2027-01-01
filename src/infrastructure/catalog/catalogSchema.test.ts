import { describe, expect, it } from 'vitest';
import { huskTrack } from '../../test/catalogFixtures';
import { parseCatalog } from './catalogSchema';

const validFile = () => ({
  sources: [
    {
      name: 'example/data',
      url: 'https://example.com/data',
      licence: 'MIT',
      commit: '0123456789abcdef0123456789abcdef01234567',
    },
  ],
  expansions: [
    { id: 'aeons-end', wave: 1, kind: 'standalone', name: { en: "Aeon's End" } },
    {
      id: 'the-depths',
      wave: 1,
      kind: 'expansion',
      name: { en: 'The Depths', fr: 'Les Profondeurs' },
    },
  ],
  cards: [
    {
      id: 'Jade',
      expansionId: 'aeons-end',
      type: 'gem',
      cost: 2,
      name: { en: 'Jade' },
      text: { en: 'Gain 2 Æ.', fr: 'Gagnez 2 Æ.' },
    },
  ],
  mages: [
    {
      id: 'Nym',
      expansionId: 'the-depths',
      name: { en: 'Nym' },
      title: { en: '' },
      abilityName: { en: 'Terminus Barrier' },
      ability: {
        en: 'Activate during your main phase:\nDiscard the top card of the nemesis deck.',
      },
      charges: 5,
      breaches: ['open', 'right', 'down', 'down'],
      startingHand: ['Cinder', 'Crystal', 'Crystal', 'Crystal', 'Crystal'],
      startingDeck: ['Crystal', 'Crystal', 'Crystal', 'Crystal', 'Crystal'],
    },
  ],
  starterCards: [
    { id: 'Crystal', type: 'gem', cost: 0, name: { en: 'Crystal' }, text: { en: 'Gain 1 Æ.' } },
  ],
  mageCards: [
    {
      id: 'Cinder',
      mageIds: ['Nym'],
      type: 'spell',
      name: { en: 'Cinder', fr: 'Cendre' },
      text: { en: '**Cast:** Deal 1 damage.\n{or}\n**Cast:** Gain 2 Æ.' },
      cost: 0,
    },
  ],
  nemeses: [
    {
      id: 'HordeCrone',
      expansionId: 'the-depths',
      name: { en: 'Horde-Crone' },
      difficulty: 6,
      health: 60,
      board: {
        unleash: { en: 'Draw a card from the trogg deck and place it into play.' },
        rules: { en: 'When a trogg is discarded, place it in the trogg discard pile.' },
        increasedDifficulty: { en: '**Rules:** All troggs have three life.' },
      },
    },
  ],
  nemesisCards: [
    {
      id: 'AgonyField',
      expansionId: 'aeons-end',
      type: 'power',
      tier: 1,
      name: { en: 'Agony Field' },
      text: { en: '**Power 2:** Unleash.' },
      power: 2,
    },
    {
      id: 'Orp',
      expansionId: 'the-depths',
      nemesisId: 'HordeCrone',
      type: 'minion',
      tier: 0,
      name: { en: 'Orp' },
      text: { en: '**Persistent:** Unleash.' },
      health: 2,
    },
  ],
});

/** The valid file with one field changed on its first nemesis card (basic) or its second (side card). */
const withNemesisCard = (index: 0 | 1, change: object) => {
  const file = validFile();
  return {
    ...file,
    nemesisCards: file.nemesisCards.map((card, i) => (i === index ? { ...card, ...change } : card)),
  };
};

/** The valid file with some fields changed on its mage card, which its mage does not start with. */
const withMageCard = (change: object) => {
  const file = withStartingHand(...Array<string>(5).fill('Crystal'));
  return { ...file, mageCards: file.mageCards.map((card) => ({ ...card, ...change })) };
};

/** The valid file with other cards in the starting hand of its mage. */
const withStartingHand = (...startingHand: string[]) => {
  const file = validFile();
  return { ...file, mages: file.mages.map((mage) => ({ ...mage, startingHand })) };
};

/** The valid file with other breaches for its mage. */
const withBreaches = (...breaches: unknown[]) => {
  const file = validFile();
  return { ...file, mages: file.mages.map((mage) => ({ ...mage, breaches })) };
};

describe('parseCatalog', () => {
  it('maps a valid file to the domain catalogue, without the sources', () => {
    const catalog = parseCatalog(validFile());
    expect(catalog.expansions.map((expansion) => expansion.id)).toEqual([
      'aeons-end',
      'the-depths',
    ]);
    expect(catalog.cards[0]).toEqual(validFile().cards[0]);
    expect(catalog.mages[0]?.title).toEqual({ en: '' });
    expect(catalog.starterCards).toEqual(validFile().starterCards);
    expect(catalog.mageCards).toEqual(validFile().mageCards);
    expect(catalog.nemeses[0]?.health).toBe(60);
    expect(catalog.nemesisCards).toEqual(validFile().nemesisCards);
    expect(catalog).not.toHaveProperty('sources');
  });

  it('rejects a starting hand without 5 cards, or with a card that is not for its mage', () => {
    expect(() => parseCatalog(withStartingHand('Crystal'))).toThrow(/startingHand/);
    const fourCrystals = ['Crystal', 'Crystal', 'Crystal', 'Crystal'];
    const market = withStartingHand(...fourCrystals, 'Jade');
    expect(() => parseCatalog(market)).toThrow(/"Nym" cannot start with "Jade"/);

    const { mages } = withStartingHand(...fourCrystals, 'Cinder');
    const other = { ...mages[0]!, id: 'Reeve', startingHand: [...fourCrystals, 'Crystal'] };
    for (const change of [{ side: true }, { mageIds: ['Reeve'] }]) {
      const file = { ...withMageCard(change), mages: [...mages, other] };
      expect(() => parseCatalog(file)).toThrow(/"Nym" cannot start with "Cinder"/);
    }
  });

  it('rejects an unknown card type', () => {
    const file = validFile();
    file.cards[0]!.type = 'treasure';
    expect(() => parseCatalog(file)).toThrow(/Invalid card catalogue/);
  });

  it('rejects a cost that is not a whole number', () => {
    const file = validFile();
    file.cards[0]!.cost = 2.5;
    expect(() => parseCatalog(file)).toThrow(/cost/);
  });

  it('rejects a negative cost', () => {
    const file = validFile();
    file.cards[0]!.cost = -1;
    expect(() => parseCatalog(file)).toThrow(/cost/);
  });

  it('rejects duplicate ids in a list', () => {
    const file = validFile();
    file.cards.push({ ...file.cards[0]! });
    expect(() => parseCatalog(file)).toThrow(/Duplicate id "Jade"/);
  });

  it('rejects duplicate expansion ids', () => {
    const file = validFile();
    file.expansions.push({ ...file.expansions[0]! });
    expect(() => parseCatalog(file)).toThrow(/Duplicate expansion id "aeons-end"/);
  });

  it('rejects an item whose expansion is unknown', () => {
    const file = validFile();
    file.nemeses[0]!.expansionId = 'the-void';
    expect(() => parseCatalog(file)).toThrow(/Unknown expansion "the-void"/);
  });

  it('requires English text', () => {
    const file = validFile();
    file.cards[0]!.text = { en: '', fr: 'Gagnez 2 Æ.' };
    expect(() => parseCatalog(file)).toThrow(/Invalid card catalogue/);
  });

  it('rejects a difficulty outside 1–10 and a health that is not positive', () => {
    const tooHard = validFile();
    tooHard.nemeses[0]!.difficulty = 11;
    expect(() => parseCatalog(tooHard)).toThrow(/difficulty/);

    const noHealth = validFile();
    noHealth.nemeses[0]!.health = 0;
    expect(() => parseCatalog(noHealth)).toThrow(/health/);
  });

  it('accepts a mage card shared by several mages', () => {
    const file = withMageCard({ mageIds: ['Nym', 'Reeve'] });
    file.mages.push({ ...file.mages[0]!, id: 'Reeve' });
    expect(parseCatalog(file).mageCards[0]?.mageIds).toEqual(['Nym', 'Reeve']);
  });

  it('rejects a mage card without a mage, of an unknown mage or listing a mage twice', () => {
    expect(() => parseCatalog(withMageCard({ mageIds: [] }))).toThrow(/mageIds/);
    expect(() => parseCatalog(withMageCard({ mageIds: ['Nym', 'Reeve'] }))).toThrow(
      /Unknown mage "Reeve"/,
    );
    expect(() => parseCatalog(withMageCard({ mageIds: ['Nym', 'Nym'] }))).toThrow(/listed twice/);
  });

  it('rejects duplicate mage card ids', () => {
    const file = validFile();
    file.mageCards.push({ ...file.mageCards[0]! });
    expect(() => parseCatalog(file)).toThrow(/Duplicate id "Cinder"/);
  });

  it('accepts abilities, minions, treasures and upgrades only as side cards', () => {
    const upgrade = { type: 'upgrade', cost: 2 };
    expect(() => parseCatalog(withMageCard(upgrade))).toThrow(/Mages only start with/);
    expect(() => parseCatalog(withMageCard({ ...upgrade, side: true }))).not.toThrow();
  });

  it('requires on mage cards a cost, a life or a level depending on the type', () => {
    const minion = { type: 'minion', side: true, cost: undefined, health: 6 };
    const treasure = { type: 'treasure', side: true, cost: undefined, level: 2 };
    expect(() => parseCatalog(withMageCard(minion))).not.toThrow();
    expect(() => parseCatalog(withMageCard(treasure))).not.toThrow();
    expect(() => parseCatalog(withMageCard({ cost: undefined }))).toThrow(/has a cost/);
    expect(() => parseCatalog(withMageCard({ ...minion, cost: 1 }))).toThrow(/has a cost/);
    expect(() => parseCatalog(withMageCard({ ...minion, health: undefined }))).toThrow(
      /have a life/,
    );
    expect(() => parseCatalog(withMageCard({ health: 6 }))).toThrow(/have a life/);
    expect(() => parseCatalog(withMageCard({ ...treasure, level: undefined }))).toThrow(
      /have a level/,
    );
  });

  it('accepts the damage of special breaches, one number per breach', () => {
    const withDamages = (...castDamages: unknown[]) => {
      const file = validFile();
      return { ...file, mages: file.mages.map((mage) => ({ ...mage, castDamages })) };
    };
    expect(parseCatalog(withDamages(0, 0, 0, 3)).mages[0]?.castDamages).toEqual([0, 0, 0, 3]);
    expect(() => parseCatalog(withDamages(0, 0, 1))).toThrow(/castDamages/);
    expect(() => parseCatalog(withDamages(0, 0, -1, 1))).toThrow(/castDamages/);
  });

  it('only lets spells touch two breaches', () => {
    const withCard = (type: string) => {
      const file = validFile();
      return {
        ...file,
        cards: file.cards.map((card) => ({ ...card, type, touchesTwoBreaches: true })),
      };
    };
    expect(parseCatalog(withCard('spell')).cards[0]?.touchesTwoBreaches).toBe(true);
    expect(() => parseCatalog(withCard('gem'))).toThrow(/Only spells can touch two breaches/);
  });

  it('accepts missing and special breaches, with one cost per position left', () => {
    const special = { position: 'left', openCosts: [3, 2] };
    expect(() => parseCatalog(withBreaches('none', 'none', 'none', special))).not.toThrow();
    expect(() =>
      parseCatalog(withBreaches('open', 'none', 'none', { ...special, openCosts: [4, 3, 2] })),
    ).toThrow(/One cost per position/);
  });

  it('rejects a mage without a breach, an unknown position and a closed breach I without costs', () => {
    expect(() => parseCatalog(withBreaches('none', 'none', 'none', 'none'))).toThrow(
      /has a breach/,
    );
    expect(() => parseCatalog(withBreaches('open', 'closed', 'down', 'down'))).toThrow(/breaches/);
    expect(() => parseCatalog(withBreaches('open', 'down', 'down'))).toThrow(/breaches/);
    expect(() => parseCatalog(withBreaches('right', 'down', 'down', 'down'))).toThrow(
      /needs its costs/,
    );
  });

  it('rejects a nemesis card of an unknown nemesis, or of a nemesis from another box', () => {
    expect(() => parseCatalog(withNemesisCard(1, { nemesisId: 'Rageborne' }))).toThrow(
      /Unknown nemesis "Rageborne"/,
    );
    expect(() => parseCatalog(withNemesisCard(1, { expansionId: 'aeons-end' }))).toThrow(
      /"HordeCrone" is in another box, "the-depths"/,
    );
  });

  it('accepts only attacks, minions and powers in tiers 1 to 3', () => {
    expect(() => parseCatalog(withNemesisCard(1, { type: 'strike' }))).not.toThrow();
    expect(() => parseCatalog(withNemesisCard(1, { type: 'strike', tier: 1 }))).toThrow(
      /Only attacks, minions and powers/,
    );
    expect(() => parseCatalog(withNemesisCard(0, { tier: 4 }))).toThrow(/tier/);
  });

  it('rejects a basic side card and an upgraded card of a nemesis', () => {
    expect(() => parseCatalog(withNemesisCard(0, { tier: 0 }))).toThrow(/side card belongs/);
    expect(() => parseCatalog(withNemesisCard(0, { upgraded: true }))).not.toThrow();
    expect(() => parseCatalog(withNemesisCard(1, { upgraded: true }))).toThrow(/Only basic cards/);
  });

  it('requires a number of power tokens on powers, and only on them', () => {
    expect(() => parseCatalog(withNemesisCard(0, { power: undefined }))).toThrow(/power tokens/);
    expect(() => parseCatalog(withNemesisCard(1, { power: 2 }))).toThrow(/power tokens/);
  });

  const withNemesis = (changes: object) => {
    const file = validFile();
    return { ...file, nemeses: file.nemeses.map((nemesis) => ({ ...nemesis, ...changes })) };
  };

  it('requires a nemesis to start with a number of tokens within its limits', () => {
    const withToken = (token: object) => () => parseCatalog(withNemesis({ token }));
    expect(withToken({ start: 4, min: 2, max: 8 })).not.toThrow();
    expect(withToken({ start: 1, min: 2 })).toThrow(/within its limits/);
    expect(withToken({ start: [2, 2, 3, 2], max: 2 })).toThrow(/within its limits/);
  });

  it('requires tokens on a nemesis with a side deck', () => {
    const sideDeck = { type: 'strike', from: 4, tokensLost: { normal: 3, expert: 1 } };
    expect(() => parseCatalog(withNemesis({ sideDeck, token: { start: 1 } }))).not.toThrow();
    expect(() => parseCatalog(withNemesis({ sideDeck }))).toThrow(/side deck collects tokens/);
  });

  it('requires what an empty side pile costs, but no token', () => {
    const destroyedTo = { normal: 'pile', expert: 'discarded' };
    const sidePile = { type: 'corruption', emptyDamage: 2, destroyedTo };
    expect(() => parseCatalog(withNemesis({ sidePile }))).not.toThrow();
    expect(() =>
      parseCatalog(withNemesis({ sidePile: { type: 'corruption', destroyedTo } })),
    ).toThrow(/emptyDamage/);
  });

  it('requires a side board whose lines cover every token of the nemesis, in order', () => {
    const token = { start: 2, max: 15 };
    const withBoard =
      (sideBoard: object, tokens: object = token) =>
      () =>
        parseCatalog(withNemesis({ sideBoard: { ...huskTrack, ...sideBoard }, token: tokens }));
    const [first, second] = huskTrack.lines;
    expect(withBoard({})).not.toThrow();
    expect(withBoard({}, { start: 2 })).toThrow(/one space for each token/);
    expect(withBoard({}, { start: 2, max: 12 })).toThrow(/one space for each token/);
    expect(withBoard({ lines: [second, first] }, { start: 2, max: 3 })).toThrow(/fewest tokens/);
    expect(withBoard({ range: { en: 'husks' } })).toThrow(/where the range goes/);
    expect(withBoard({ lines: [{ ...first, upTo: 15, effect: { tokens: 4 } }] })).toThrow(/effect/);
  });

  it('requires the whole rule of an extra pile', () => {
    const moreCards = { normal: 0, expert: 9 };
    const extraPile = { type: 'devoured', startsWith: 'gem', moreCards, emptyDamage: 2 };
    expect(() => parseCatalog(withNemesis({ extraPile }))).not.toThrow();
    expect(() => parseCatalog(withNemesis({ extraPile: { ...extraPile, type: 'eaten' } }))).toThrow(
      /type/,
    );
    expect(() => parseCatalog(withNemesis({ extraPile: { type: 'devoured' } }))).toThrow(
      /startsWith/,
    );
  });

  it('rejects unknown fields and a wrong expansion kind', () => {
    const extraField = { ...validFile(), promos: [] };
    expect(() => parseCatalog(extraField)).toThrow(/Invalid card catalogue/);

    const wrongKind = validFile();
    wrongKind.expansions[0]!.kind = 'promo';
    expect(() => parseCatalog(wrongKind)).toThrow(/kind/);
  });

  it('rejects data that is not a catalogue', () => {
    expect(() => parseCatalog(null)).toThrow(/Invalid card catalogue/);
    expect(() => parseCatalog({ expansions: [] })).toThrow(/Invalid card catalogue/);
  });
});
