/** Turns the saved data into a value, or null when it is not valid. */
export type SavedDataReader<T> = (data: unknown) => T | null;

/**
 * One JSON value kept in Web Storage under a key, checked when it is read.
 * Missing, unreadable or invalid data reads as null, so a corrupted entry never breaks the app.
 */
export class JsonStorage<T> {
  private readonly key: string;
  private readonly parse: SavedDataReader<T>;
  private readonly storage: Storage;

  constructor(key: string, parse: SavedDataReader<T>, storage: Storage = localStorage) {
    this.key = key;
    this.parse = parse;
    this.storage = storage;
  }

  read(): T | null {
    const raw = this.storage.getItem(this.key);
    if (raw === null) return null;
    try {
      return this.parse(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  write(value: T): void {
    this.storage.setItem(this.key, JSON.stringify(value));
  }
}
