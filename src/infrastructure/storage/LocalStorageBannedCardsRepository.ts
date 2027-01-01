import type { BannedCardsRepository } from '@application/market/BannedCardsRepository';
import { JsonStorage } from './JsonStorage';
import { isListOf, isObject, isString } from './savedData';

interface SavedBannedCards {
  readonly version: 1;
  readonly cardIds: readonly string[];
}

const parse = (data: unknown): SavedBannedCards | null =>
  isObject(data) && data.version === 1 && isListOf(isString)(data.cardIds)
    ? { version: 1, cardIds: data.cardIds }
    : null;

/** Keeps the banned market cards in this browser's localStorage. */
export class LocalStorageBannedCardsRepository implements BannedCardsRepository {
  private readonly entry: JsonStorage<SavedBannedCards>;

  constructor(storage: Storage = localStorage) {
    this.entry = new JsonStorage('aec-banned-cards', parse, storage);
  }

  load(): Promise<ReadonlySet<string>> {
    return Promise.resolve(new Set(this.entry.read()?.cardIds ?? []));
  }

  save(cardIds: ReadonlySet<string>): Promise<void> {
    this.entry.write({ version: 1, cardIds: [...cardIds] });
    return Promise.resolve();
  }
}
