import { z } from '@infrastructure/shared/zod';
import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import { JsonStorage } from './JsonStorage';

const schema = z.object({ version: z.literal(1), cardIds: z.array(z.string()) });

/** Keeps the banned market cards in this browser's localStorage. */
export class LocalStorageBannedCardsRepository implements BannedCardsRepository {
  private readonly entry: JsonStorage<z.infer<typeof schema>>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-banned-cards', schema, storage);
  }

  load(): Promise<ReadonlySet<string>> {
    return Promise.resolve(new Set(this.entry.read()?.cardIds ?? []));
  }

  save(cardIds: ReadonlySet<string>): Promise<void> {
    this.entry.write({ version: 1, cardIds: [...cardIds] });
    return Promise.resolve();
  }
}
