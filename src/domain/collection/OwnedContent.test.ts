import { describe, expect, it } from 'vitest';
import { card, mage, nemesis, nemesisCard, testCatalog } from '../../test/catalogFixtures';
import { Collection } from './Collection';
import { ownedBasicNemesisCards, ownedContent } from './OwnedContent';

describe('ownedContent', () => {
  const catalog = testCatalog({
    cards: [card('jade', 'gem', 2, 'aeons-end'), card('void-bond', 'spell', 4, 'the-depths')],
    mages: [mage('brama', 'aeons-end'), mage('nym', 'the-depths')],
    nemeses: [nemesis('rageborne', 3, 'aeons-end'), nemesis('horde-crone', 6, 'the-depths')],
  });

  it('keeps only the content of owned boxes', () => {
    const owned = ownedContent(catalog, Collection.of(['the-depths']));
    expect(owned.cards.map(({ id }) => id)).toEqual(['void-bond']);
    expect(owned.mages.map(({ id }) => id)).toEqual(['nym']);
    expect(owned.nemeses.map(({ id }) => id)).toEqual(['horde-crone']);
  });

  it('returns nothing for an empty collection', () => {
    const owned = ownedContent(catalog, Collection.empty());
    expect(owned).toEqual({ cards: [], mages: [], nemeses: [] });
  });

  it('counts a card reprinted in two owned boxes once', () => {
    const reprint = { ...card('jade-reprint', 'gem', 2, 'the-depths'), name: { en: 'Jade' } };
    const original = { ...card('jade', 'gem', 2, 'aeons-end'), name: { en: 'Jade' } };
    const owned = ownedContent(
      testCatalog({ cards: [original, reprint] }),
      Collection.of(['aeons-end', 'the-depths']),
    );
    expect(owned.cards.map(({ id }) => id)).toEqual(['jade']);
  });

  it('keeps every version of a mage', () => {
    const versions = [
      { ...mage('xaxos', 'aeons-end'), name: { en: 'Xaxos' } },
      { ...mage('xaxos-void', 'the-depths'), name: { en: 'Xaxos' } },
    ];
    const owned = ownedContent(
      testCatalog({ mages: versions }),
      Collection.of(['aeons-end', 'the-depths']),
    );
    expect(owned.mages.map(({ id }) => id)).toEqual(['xaxos', 'xaxos-void']);
  });
});

describe('ownedBasicNemesisCards', () => {
  it('keeps the basic cards of owned boxes, each name once', () => {
    const catalog = testCatalog({
      nemesisCards: [
        nemesisCard('topple'),
        nemesisCard('topple-reprint', { expansionId: 'the-depths', name: { en: 'topple' } }),
        nemesisCard('upgraded', { upgraded: true }),
        nemesisCard('cleave', { nemesisId: 'rageborne' }),
        nemesisCard('not-owned', { expansionId: 'the-void' }),
        nemesisCard('mutilate', { expansionId: 'the-depths', tier: 2 }),
      ],
    });
    const owned = ownedBasicNemesisCards(catalog, Collection.of(['aeons-end', 'the-depths']));
    expect(owned.map(({ id }) => id)).toEqual(['topple', 'mutilate']);
  });
});
