import { describe, expect, it } from 'vitest';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { card } from '../../../test/catalogFixtures';
import { groupHand } from './groupHand';

const known: readonly PlayerCard[] = [
  { ...card('Crystal', 'gem', 0), isStarter: true },
  card('Garnet', 'gem', 0),
  card('Spark', 'spell', 0),
  card('Jade', 'gem', 4),
  card('Dynamo', 'relic', 4),
  card('Blaze', 'spell', 4),
  card('Radiance', 'spell', 8),
  { ...card('Contagion', 'gem', 0), type: 'corruption' },
];
const group = (...hand: string[]) =>
  groupHand(hand, (id) => known.find((found) => found.id === id)).map(
    ({ card: { id }, count, index }) => [id, count, index],
  );

describe('groupHand', () => {
  it('puts the highest cost first, then spells, relics and gems', () => {
    expect(group('Crystal', 'Jade', 'Spark', 'Dynamo', 'Radiance', 'Blaze')).toEqual([
      ['Radiance', 1, 4],
      ['Blaze', 1, 5],
      ['Dynamo', 1, 3],
      ['Jade', 1, 1],
      ['Spark', 1, 2],
      ['Crystal', 1, 0],
    ]);
  });

  it('puts what the nemesis gave before everything else', () => {
    expect(group('Radiance', 'Contagion').map(([id]) => id)).toEqual(['Contagion', 'Radiance']);
  });

  it('puts the special card of a mage before those that everyone has', () => {
    expect(group('Crystal', 'Garnet')).toEqual([
      ['Garnet', 1, 1],
      ['Crystal', 1, 0],
    ]);
  });

  it('puts the copies of a card together', () => {
    expect(group('Crystal', 'Spark', 'Crystal', 'Crystal')).toEqual([
      ['Spark', 1, 1],
      ['Crystal', 3, 0],
    ]);
  });

  it('leaves out a card that is not in the catalogue', () => {
    expect(group('Unknown')).toEqual([]);
  });
});
