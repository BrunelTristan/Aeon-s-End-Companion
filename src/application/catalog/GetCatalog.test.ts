import { describe, expect, it, vi } from 'vitest';
import { testCatalog } from '../../test/catalogFixtures';
import { StaticCatalogReader } from '../../test/fakes';
import { GetCatalog } from './GetCatalog';

describe('GetCatalog', () => {
  it('reads the catalogue in the language of the player', async () => {
    const catalog = testCatalog();
    const reader = new StaticCatalogReader(catalog);
    const readIn = vi.spyOn(reader, 'readIn');
    expect(await new GetCatalog(reader).execute('de')).toBe(catalog);
    expect(readIn).toHaveBeenCalledWith('de');
  });
});
