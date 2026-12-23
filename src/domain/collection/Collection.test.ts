import { describe, expect, it } from 'vitest';
import { EXPANSIONS } from '../../test/catalogFixtures';
import { Collection } from './Collection';

describe('Collection', () => {
  it('starts empty', () => {
    const collection = Collection.empty();
    expect(collection.size).toBe(0);
    expect(collection.expansionIds).toEqual([]);
  });

  it('adds and removes a box, without changing the original', () => {
    const empty = Collection.empty();
    const withDepths = empty.add('the-depths');
    expect(withDepths.has('the-depths')).toBe(true);
    expect(empty.has('the-depths')).toBe(false);
    expect(withDepths.remove('the-depths').has('the-depths')).toBe(false);
    expect(withDepths.has('the-depths')).toBe(true);
  });

  it('keeps the same boxes when adding an owned box or removing a missing one', () => {
    const collection = Collection.of(['aeons-end']);
    expect(collection.add('aeons-end').expansionIds).toEqual(['aeons-end']);
    expect(collection.remove('the-void').expansionIds).toEqual(['aeons-end']);
  });

  it('ignores duplicate ids', () => {
    expect(Collection.of(['aeons-end', 'aeons-end']).size).toBe(1);
  });

  it('accepts expansions without any standalone box, and reports it', () => {
    const collection = Collection.of(['the-depths', 'the-void']);
    expect(collection.size).toBe(2);
    expect(collection.hasStandalone(EXPANSIONS)).toBe(false);
    expect(collection.add('war-eternal').hasStandalone(EXPANSIONS)).toBe(true);
  });

  describe('waves', () => {
    it('reports whether none, some or all boxes of a wave are owned', () => {
      expect(Collection.empty().waveOwnership(EXPANSIONS, 1)).toBe('none');
      expect(Collection.of(['the-depths']).waveOwnership(EXPANSIONS, 1)).toBe('some');
      expect(
        Collection.of(['aeons-end', 'the-depths', 'the-nameless']).waveOwnership(EXPANSIONS, 1),
      ).toBe('all');
    });

    it('adds every box of a wave, keeping the other waves', () => {
      const collection = Collection.of(['the-depths', 'war-eternal']).addWave(EXPANSIONS, 1);
      expect(collection.expansionIds).toEqual(
        expect.arrayContaining(['aeons-end', 'the-depths', 'the-nameless', 'war-eternal']),
      );
      expect(collection.size).toBe(4);
    });

    it('removes every owned box of a wave, keeping the other waves', () => {
      const collection = Collection.of(['the-depths', 'war-eternal']).removeWave(EXPANSIONS, 1);
      expect(collection.expansionIds).toEqual(['war-eternal']);
    });
  });
});
