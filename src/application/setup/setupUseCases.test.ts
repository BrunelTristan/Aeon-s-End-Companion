import { beforeEach, describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import type { GameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES, withMage, withPlayerCount } from '@domain/setup/SetupChoices';
import { constantRandom, mage, nemesis, testCatalog } from '../../test/catalogFixtures';
import {
  InMemoryBannedCardsRepository,
  InMemoryCollectionRepository,
  InMemorySetupChoicesRepository,
  StaticCatalogReader,
} from '../../test/fakes';
import { BanMarketCard } from './BanMarketCard';
import { DrawGameSetup } from './DrawGameSetup';
import { DrawPoolReader } from './DrawPoolReader';
import { GetSetupChoices } from './GetSetupChoices';
import { RedrawMage } from './RedrawMage';
import { RedrawMarketPile } from './RedrawMarketPile';
import { RedrawNemesis } from './RedrawNemesis';

describe('setup use cases', () => {
  const random = constantRandom(0.5);
  let collections: InMemoryCollectionRepository;
  let banned: InMemoryBannedCardsRepository;
  let choices: InMemorySetupChoicesRepository;
  let pool: DrawPoolReader;

  beforeEach(() => {
    const catalog = testCatalog({
      mages: [...testCatalog().mages, mage('nym', 'the-depths')],
      nemeses: [...testCatalog().nemeses, nemesis('horde-crone', 6, 'the-depths')],
    });
    collections = new InMemoryCollectionRepository(Collection.of(['aeons-end']));
    banned = new InMemoryBannedCardsRepository();
    choices = new InMemorySetupChoicesRepository();
    pool = new DrawPoolReader(new StaticCatalogReader(catalog), collections, banned);
  });

  const drawn = async (): Promise<GameSetup> => {
    const result = await new DrawGameSetup(pool, choices, random).execute(DEFAULT_SETUP_CHOICES);
    if (!result.ok) throw new Error(`Draw failed: ${result.error.reason}`);
    return result.value;
  };

  describe('GetSetupChoices', () => {
    it('returns the defaults before the first game', async () => {
      expect(await new GetSetupChoices(choices, pool).execute()).toEqual(DEFAULT_SETUP_CHOICES);
    });

    it('returns the last choices, without what the collection no longer owns', async () => {
      choices.choices = withMage(
        withMage(withPlayerCount(DEFAULT_SETUP_CHOICES, 3), 0, 'brama'),
        1,
        'nym',
      );
      const result = await new GetSetupChoices(choices, pool).execute();
      expect(result.playerCount).toBe(3);
      expect(result.mageIds).toEqual(['brama', null, null, null]);
    });
  });

  describe('DrawGameSetup', () => {
    it('draws only from owned boxes and remembers the choices', async () => {
      const three = withPlayerCount(DEFAULT_SETUP_CHOICES, 3);
      const result = await new DrawGameSetup(pool, choices, random).execute(three);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.mages.every(({ expansionId }) => expansionId === 'aeons-end')).toBe(true);
      expect(result.value.nemesis.expansionId).toBe('aeons-end');
      expect(choices.choices).toEqual(three);
    });

    it('never draws banned cards', async () => {
      const gems = testCatalog().cards.filter(({ type }) => type === 'gem');
      banned.cardIds = new Set(gems.slice(1).map(({ id }) => id));
      const result = await new DrawGameSetup(pool, choices, random).execute(DEFAULT_SETUP_CHOICES);
      expect(result).toEqual({
        ok: false,
        error: { reason: 'market', market: { reason: 'not-enough-cards', type: 'gem' } },
      });
    });

    it('fails without a collection', async () => {
      collections.collection = null;
      const result = await new DrawGameSetup(pool, choices, random).execute(DEFAULT_SETUP_CHOICES);
      expect(result).toEqual({ ok: false, error: { reason: 'empty-collection' } });
    });
  });

  describe('re-draws', () => {
    it('redraws the nemesis, a mage and a market pile', async () => {
      const setup = await drawn();
      const nemesis = await new RedrawNemesis(pool, random).execute(setup);
      expect(nemesis.ok && nemesis.value.nemesis.id).not.toBe(setup.nemesis.id);
      const mageResult = await new RedrawMage(pool, random).execute(setup, 1);
      expect(mageResult.ok && mageResult.value.mages[1]?.id).not.toBe(setup.mages[1]?.id);
      const pile = await new RedrawMarketPile(pool, random).execute(setup, 4);
      expect(pile.ok && pile.value.market[4]?.card.id).not.toBe(setup.market[4]?.card.id);
    });
  });

  describe('BanMarketCard', () => {
    it('bans the card and replaces it', async () => {
      const setup = await drawn();
      const bannedCard = setup.market[2]?.card;
      const result = await new BanMarketCard(pool, banned, random).execute(setup, 2);
      expect(result.ok).toBe(true);
      expect(result.ok && result.value.market[2]?.card.id).not.toBe(bannedCard?.id);
      expect([...banned.cardIds]).toEqual([bannedCard?.id]);
    });

    it('bans nothing when no other card fits the slot', async () => {
      const setup = await drawn();
      collections.collection = Collection.of(['aeons-end']);
      const onlyMarket = new DrawPoolReader(
        new StaticCatalogReader(
          testCatalog({ cards: setup.market.map(({ card: marketCard }) => marketCard) }),
        ),
        collections,
        banned,
      );
      const result = await new BanMarketCard(onlyMarket, banned, random).execute(setup, 0);
      expect(result.ok).toBe(false);
      expect(banned.cardIds.size).toBe(0);
    });

    it('rejects an index outside the market', async () => {
      const setup = await drawn();
      await expect(new BanMarketCard(pool, banned, random).execute(setup, 12)).rejects.toThrow(
        RangeError,
      );
    });
  });
});
