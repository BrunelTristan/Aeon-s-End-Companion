import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP_CHOICES, withPlayerCount } from '@domain/setup/SetupChoices';
import { InMemorySetupChoicesRepository } from '../../test/fakes';
import { SaveSetupChoices } from './SaveSetupChoices';

describe('SaveSetupChoices', () => {
  it('saves the choices', async () => {
    const repository = new InMemorySetupChoicesRepository();
    const solo = withPlayerCount(DEFAULT_SETUP_CHOICES, 1);
    await new SaveSetupChoices(repository).execute(solo);
    expect(repository.choices).toEqual(solo);
  });
});
