import type { Expansion } from '@domain/catalog/Expansion';

/** Whether a wave's boxes are all owned, some of them, or none. */
export type WaveOwnership = 'all' | 'some' | 'none';

/**
 * The boxes a player owns, as expansion ids. Any subset is allowed: no box is mandatory,
 * because expansions can be played with the basic cards of any standalone box.
 * A collection never changes: adding or removing boxes returns a new one.
 */
export class Collection {
  private readonly ids: ReadonlySet<string>;

  private constructor(ids: ReadonlySet<string>) {
    this.ids = ids;
  }

  static of(expansionIds: Iterable<string>): Collection {
    return new Collection(new Set(expansionIds));
  }

  static empty(): Collection {
    return new Collection(new Set());
  }

  get expansionIds(): readonly string[] {
    return [...this.ids];
  }

  get size(): number {
    return this.ids.size;
  }

  has(expansionId: string): boolean {
    return this.ids.has(expansionId);
  }

  add(expansionId: string): Collection {
    return Collection.of([...this.ids, expansionId]);
  }

  remove(expansionId: string): Collection {
    return Collection.of([...this.ids].filter((id) => id !== expansionId));
  }

  addWave(expansions: readonly Expansion[], wave: number): Collection {
    return Collection.of([...this.ids, ...idsOfWave(expansions, wave)]);
  }

  removeWave(expansions: readonly Expansion[], wave: number): Collection {
    const waveIds = new Set(idsOfWave(expansions, wave));
    return Collection.of([...this.ids].filter((id) => !waveIds.has(id)));
  }

  waveOwnership(expansions: readonly Expansion[], wave: number): WaveOwnership {
    const waveIds = idsOfWave(expansions, wave);
    const owned = waveIds.filter((id) => this.ids.has(id)).length;
    if (owned === 0) return 'none';
    return owned === waveIds.length ? 'all' : 'some';
  }

  /**
   * True when at least one standalone box is owned. Without one, the basic cards (crystals, sparks,
   * nemesis basic cards) are missing: the app warns but does not block.
   */
  hasStandalone(expansions: readonly Expansion[]): boolean {
    return expansions.some(
      (expansion) => expansion.kind === 'standalone' && this.ids.has(expansion.id),
    );
  }
}

function idsOfWave(expansions: readonly Expansion[], wave: number): string[] {
  return expansions.filter((expansion) => expansion.wave === wave).map(({ id }) => id);
}
