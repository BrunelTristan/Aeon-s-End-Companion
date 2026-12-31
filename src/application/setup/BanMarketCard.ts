import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import {
  drawableCards,
  redrawMarketPile,
  type GameSetup,
  type SetupFailure,
} from '@domain/setup/GameSetup';
import type { RandomSource } from '@domain/shared/RandomSource';
import type { Result } from '@domain/shared/Result';
import type { DrawPoolReader } from './DrawPoolReader';

/**
 * Bans the card of one market pile so it is never drawn again, and replaces it.
 * When no other card fits the slot, nothing is banned.
 */
export class BanMarketCard {
  private readonly pool: DrawPoolReader;
  private readonly banned: BannedCardsRepository;
  private readonly random: RandomSource;

  constructor(pool: DrawPoolReader, banned: BannedCardsRepository, random: RandomSource) {
    this.pool = pool;
    this.banned = banned;
    this.random = random;
  }

  async execute(setup: GameSetup, index: number): Promise<Result<GameSetup, SetupFailure>> {
    const pile = setup.market[index];
    if (!pile) throw new RangeError(`No market pile at index ${index}`);
    const cards = drawableCards(await this.pool.read());
    const result = redrawMarketPile(
      setup,
      index,
      cards.filter(({ id }) => id !== pile.card.id),
      this.random,
    );
    if (result.ok) {
      const banned = new Set(await this.banned.load());
      banned.add(pile.card.id);
      await this.banned.save(banned);
    }
    return result;
  }
}
