/** Where the ids of banned market cards are kept on the device. */
export interface BannedCardsRepository {
  load(): Promise<ReadonlySet<string>>;
  save(cardIds: ReadonlySet<string>): Promise<void>;
}
