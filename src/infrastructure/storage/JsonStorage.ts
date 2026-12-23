import type { z } from 'zod';

/**
 * One JSON value kept in Web Storage under a key, validated with a Zod schema on read.
 * Missing, unreadable or invalid data reads as null, so a corrupted entry never breaks the app.
 */
export class JsonStorage<T> {
  private readonly key: string;
  private readonly schema: z.ZodType<T>;
  private readonly storage: Storage;

  constructor(key: string, schema: z.ZodType<T>, storage: Storage = localStorage) {
    this.key = key;
    this.schema = schema;
    this.storage = storage;
  }

  read(): T | null {
    const raw = this.storage.getItem(this.key);
    if (raw === null) return null;
    try {
      const parsed = this.schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  write(value: T): void {
    this.storage.setItem(this.key, JSON.stringify(value));
  }
}
