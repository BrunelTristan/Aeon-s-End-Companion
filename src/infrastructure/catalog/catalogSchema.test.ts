import { describe, expect, it } from 'vitest';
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
    },
  ],
  nemeses: [
    {
      id: 'HordeCrone',
      expansionId: 'the-depths',
      name: { en: 'Horde-Crone' },
      difficulty: 6,
      health: 60,
    },
  ],
});

describe('parseCatalog', () => {
  it('maps a valid file to the domain catalogue, without the sources', () => {
    const catalog = parseCatalog(validFile());
    expect(catalog.expansions.map((expansion) => expansion.id)).toEqual([
      'aeons-end',
      'the-depths',
    ]);
    expect(catalog.cards[0]).toEqual(validFile().cards[0]);
    expect(catalog.mages[0]?.title).toEqual({ en: '' });
    expect(catalog.nemeses[0]?.health).toBe(60);
    expect(catalog).not.toHaveProperty('sources');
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
