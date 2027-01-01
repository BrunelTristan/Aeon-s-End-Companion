import { describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import { DEFAULT_SETUP_CHOICES, type SetupChoices } from '@domain/setup/SetupChoices';
import { LocalStorageBannedCardsRepository } from './LocalStorageBannedCardsRepository';
import { LocalStorageCollectionRepository } from './LocalStorageCollectionRepository';
import { LocalStorageSetupChoicesRepository } from './LocalStorageSetupChoicesRepository';

describe('LocalStorageCollectionRepository', () => {
  it('returns null before the first save', async () => {
    expect(await new LocalStorageCollectionRepository().load()).toBeNull();
  });

  it('returns what was saved, in another instance', async () => {
    await new LocalStorageCollectionRepository().save(Collection.of(['aeons-end', 'the-void']));
    const loaded = await new LocalStorageCollectionRepository().load();
    expect(loaded?.expansionIds).toEqual(['aeons-end', 'the-void']);
  });

  it('keeps an empty collection apart from no collection', async () => {
    await new LocalStorageCollectionRepository().save(Collection.empty());
    expect((await new LocalStorageCollectionRepository().load())?.size).toBe(0);
  });

  it.each(['not json', '{"version":2,"expansionIds":[]}', '{"version":1}'])(
    'reads %s as no collection',
    async (raw) => {
      localStorage.setItem('aec-collection', raw);
      expect(await new LocalStorageCollectionRepository().load()).toBeNull();
    },
  );
});

describe('LocalStorageBannedCardsRepository', () => {
  it('starts empty and returns what was saved', async () => {
    const repository = new LocalStorageBannedCardsRepository();
    expect((await repository.load()).size).toBe(0);
    await repository.save(new Set(['Jade', 'VoidBond']));
    expect([...(await new LocalStorageBannedCardsRepository().load())]).toEqual([
      'Jade',
      'VoidBond',
    ]);
  });

  it('reads invalid data as no banned cards', async () => {
    localStorage.setItem('aec-banned-cards', '{"version":1,"cardIds":"Jade"}');
    expect((await new LocalStorageBannedCardsRepository().load()).size).toBe(0);
  });
});

describe('LocalStorageSetupChoicesRepository', () => {
  it.each(['not json', 'null', '{"version":2,"choices":{}}', '{"version":1,"choices":[]}'])(
    'reads %s as no choices',
    async (raw) => {
      localStorage.setItem('aec-setup-choices', raw);
      expect(await new LocalStorageSetupChoicesRepository().load()).toBeNull();
    },
  );

  it('returns null before the first save', async () => {
    expect(await new LocalStorageSetupChoicesRepository().load()).toBeNull();
  });

  it('returns what was saved', async () => {
    const choices: SetupChoices = {
      playerCount: 3,
      presetId: 'setup-4',
      nemesisId: 'Rageborne',
      difficulty: 'hard',
      difficultyMode: 'expert',
      mageIds: ['Brama', null, 'Jian', null],
    };
    await new LocalStorageSetupChoicesRepository().save(choices);
    expect(await new LocalStorageSetupChoicesRepository().load()).toEqual(choices);
  });

  it('replaces invalid fields with their defaults', async () => {
    localStorage.setItem(
      'aec-setup-choices',
      JSON.stringify({
        version: 1,
        choices: {
          playerCount: 9,
          presetId: 3,
          nemesisId: 4,
          difficulty: 'nightmare',
          mageIds: 'x',
        },
      }),
    );
    expect(await new LocalStorageSetupChoicesRepository().load()).toEqual(DEFAULT_SETUP_CHOICES);
  });
});
