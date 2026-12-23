import type { BannedCardsRepository } from './BannedCardsRepository';

/** Lets a banned card appear in the market again. */
export class UnbanCard {
  private readonly banned: BannedCardsRepository;

  constructor(banned: BannedCardsRepository) {
    this.banned = banned;
  }

  async execute(cardId: string): Promise<void> {
    const banned = new Set(await this.banned.load());
    banned.delete(cardId);
    await this.banned.save(banned);
  }
}
