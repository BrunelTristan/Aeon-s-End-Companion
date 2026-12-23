import { describe, expect, it, vi } from 'vitest';
import type { Catalog } from '@domain/catalog/Catalog';
import { JsonCatalogRepository } from './JsonCatalogRepository';

/** Boxes whose upstream data has no mages or no nemeses (checked when the data was imported). */
const BOXES_WITHOUT_MAGES = ['legacy', 'buried-secrets', 'the-ruins'];
const BOXES_WITHOUT_NEMESES = ['buried-secrets', 'the-ruins', 'tales-of-old-gravehold'];

describe('JsonCatalogRepository with the bundled data', () => {
  const catalogPromise: Promise<Catalog> = new JsonCatalogRepository().read();

  it('has the 27 boxes of waves 1 to 9, 8 of them standalone', async () => {
    const { expansions } = await catalogPromise;
    expect(expansions).toHaveLength(27);
    expect(new Set(expansions.map((expansion) => expansion.wave))).toEqual(
      new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]),
    );
    expect(
      expansions.filter((expansion) => expansion.kind === 'standalone').map((e) => e.id),
    ).toEqual([
      'aeons-end',
      'war-eternal',
      'legacy',
      'the-new-age',
      'outcasts',
      'legacy-of-gravehold',
      'the-descent',
      'beyond-the-breach',
    ]);
  });

  it('lists the boxes by wave, standalone first', async () => {
    const { expansions } = await catalogPromise;
    const order = expansions.map((expansion) => [expansion.wave, expansion.kind === 'standalone']);
    const sorted = [...order].sort(([waveA, standaloneA], [waveB, standaloneB]) =>
      waveA === waveB ? Number(standaloneB) - Number(standaloneA) : Number(waveA) - Number(waveB),
    );
    expect(order).toEqual(sorted);
  });

  it('has unique ids in each list', async () => {
    const catalog = await catalogPromise;
    for (const list of [catalog.expansions, catalog.cards, catalog.mages, catalog.nemeses]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('puts every card, mage and nemesis in a known box', async () => {
    const catalog = await catalogPromise;
    const expansionIds = new Set(catalog.expansions.map((expansion) => expansion.id));
    for (const item of [...catalog.cards, ...catalog.mages, ...catalog.nemeses]) {
      expect(expansionIds).toContain(item.expansionId);
    }
  });

  it('gives every box supply cards, and mages and nemeses where the data has some', async () => {
    const catalog = await catalogPromise;
    for (const { id } of catalog.expansions) {
      const inBox = (item: { expansionId: string }) => item.expansionId === id;
      expect(catalog.cards.some(inBox), `${id} has cards`).toBe(true);
      expect(catalog.mages.some(inBox), `${id} has mages`).toBe(!BOXES_WITHOUT_MAGES.includes(id));
      expect(catalog.nemeses.some(inBox), `${id} has nemeses`).toBe(
        !BOXES_WITHOUT_NEMESES.includes(id),
      );
    }
  });

  it('has gems, relics and spells with whole, non-negative costs', async () => {
    const { cards } = await catalogPromise;
    for (const type of ['gem', 'relic', 'spell'] as const) {
      expect(cards.filter((card) => card.type === type).length).toBeGreaterThan(50);
    }
    for (const card of cards) {
      expect(Number.isInteger(card.cost) && card.cost >= 0, card.id).toBe(true);
    }
  });

  it('has nemesis difficulties from 1 to 10 and positive health', async () => {
    const { nemeses } = await catalogPromise;
    for (const nemesis of nemeses) {
      expect(nemesis.difficulty).toBeGreaterThanOrEqual(1);
      expect(nemesis.difficulty).toBeLessThanOrEqual(10);
      expect(nemesis.health).toBeGreaterThan(0);
    }
  });

  it('has English text everywhere and French for most card texts', async () => {
    const { cards } = await catalogPromise;
    expect(cards.every((card) => card.name.en && card.text.en)).toBe(true);
    const translated = cards.filter((card) => card.text.fr).length;
    expect(translated / cards.length).toBeGreaterThan(0.9);
  });

  it('uses only the documented text markup', async () => {
    const { cards, mages } = await catalogPromise;
    const texts = [
      ...cards.flatMap((card) => [card.text.en, card.text.fr ?? '']),
      ...mages.flatMap((mage) => [mage.ability.en, mage.ability.fr ?? '']),
    ];
    for (const text of texts) {
      expect(text).not.toMatch(/<[a-z/]|&[a-z]+;|\(ou\)|\(hr\)/i);
      expect(text).not.toMatch(/\n\n|^\s|\s$/);
    }
  });
});

describe('JsonCatalogRepository', () => {
  const minimalFile = {
    sources: [],
    expansions: [{ id: 'aeons-end', wave: 1, kind: 'standalone', name: { en: "Aeon's End" } }],
    cards: [],
    mages: [],
    nemeses: [],
  };

  it('loads and parses the data once, then returns the same catalogue', async () => {
    const load = vi.fn(() => Promise.resolve(minimalFile));
    const repository = new JsonCatalogRepository(load);

    const first = await repository.read();
    const second = await repository.read();

    expect(second).toBe(first);
    expect(load).toHaveBeenCalledTimes(1);
    expect(first.expansions[0]?.id).toBe('aeons-end');
  });

  it('rejects invalid data', async () => {
    const repository = new JsonCatalogRepository(() => Promise.resolve({ cards: 'none' }));
    await expect(repository.read()).rejects.toThrow(/Invalid card catalogue/);
  });

  it('can retry after a failed load', async () => {
    const load = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(minimalFile);
    const repository = new JsonCatalogRepository(load);

    await expect(repository.read()).rejects.toThrow('offline');
    await expect(repository.read()).resolves.toMatchObject({ expansions: [{ id: 'aeons-end' }] });
    expect(load).toHaveBeenCalledTimes(2);
  });
});
