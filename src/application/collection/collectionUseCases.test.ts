import { describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import { InMemoryCollectionRepository } from '../../test/fakes';
import { GetCollection } from './GetCollection';
import { SaveCollection } from './SaveCollection';

describe('collection use cases', () => {
  it('returns an empty collection before the first save, then the saved collection', async () => {
    const repository = new InMemoryCollectionRepository();
    expect((await new GetCollection(repository).execute()).size).toBe(0);
    await new SaveCollection(repository).execute(Collection.of(['the-depths']));
    expect((await new GetCollection(repository).execute()).expansionIds).toEqual(['the-depths']);
  });
});
