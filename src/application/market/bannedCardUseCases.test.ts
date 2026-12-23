import { describe, expect, it } from 'vitest';
import { testCatalog } from '../../test/catalogFixtures';
import { InMemoryBannedCardsRepository, StaticCatalogReader } from '../../test/fakes';
import { GetBannedCards } from './GetBannedCards';
import { UnbanCard } from './UnbanCard';

describe('banned card use cases', () => {
  const catalog = new StaticCatalogReader(testCatalog());

  it('lists banned cards in catalogue order, ignoring unknown ids', async () => {
    const banned = new InMemoryBannedCardsRepository(new Set(['spell-5-1', 'gem-2-1', 'gone']));
    const cards = await new GetBannedCards(catalog, banned).execute();
    expect(cards.map(({ id }) => id)).toEqual(['gem-2-1', 'spell-5-1']);
  });

  it('unbans a card', async () => {
    const banned = new InMemoryBannedCardsRepository(new Set(['gem-2-1', 'spell-5-1']));
    await new UnbanCard(banned).execute('gem-2-1');
    expect([...banned.cardIds]).toEqual(['spell-5-1']);
  });
});
