import { describe, expect, it } from 'vitest';
import { testCatalog } from '../../test/catalogFixtures';
import { StaticCatalogReader } from '../../test/fakes';
import { GetCatalog } from './GetCatalog';

describe('GetCatalog', () => {
  it('reads the catalogue', async () => {
    const catalog = testCatalog();
    expect(await new GetCatalog(new StaticCatalogReader(catalog)).execute()).toBe(catalog);
  });
});
