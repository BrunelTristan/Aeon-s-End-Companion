import type { Catalog } from '@domain/catalog/Catalog';
import type { Mage } from '@domain/catalog/Mage';
import type { Nemesis } from '@domain/catalog/Nemesis';
import type { NemesisCard } from '@domain/catalog/NemesisCard';
import type { SupplyCard } from '@domain/catalog/SupplyCard';
import type { Collection } from './Collection';

/** The part of the catalogue that a collection gives access to. */
export interface OwnedContent {
  readonly cards: readonly SupplyCard[];
  readonly mages: readonly Mage[];
  readonly nemeses: readonly Nemesis[];
}

/** Keeps the first card of each English name: a card reprinted in two owned boxes counts once. */
function uniqueByName<T extends { readonly name: { readonly en: string } }>(
  items: readonly T[],
): T[] {
  const seen = new Set<string>();
  return items.filter(({ name }) => {
    const key = name.en.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Mages and nemeses are all kept: the same character can come in several versions (Xaxos in four boxes),
 * and the players may want a given one.
 */
export function ownedContent(catalog: Catalog, collection: Collection): OwnedContent {
  const owned = <T extends { readonly expansionId: string }>(items: readonly T[]): T[] =>
    items.filter(({ expansionId }) => collection.has(expansionId));
  return {
    cards: uniqueByName(owned(catalog.cards)),
    mages: owned(catalog.mages),
    nemeses: owned(catalog.nemeses),
  };
}

/** The basic cards for the nemesis deck of a single game: upgraded ones are for expeditions. */
export const ownedBasicNemesisCards = (catalog: Catalog, collection: Collection): NemesisCard[] =>
  uniqueByName(
    catalog.nemesisCards.filter(
      ({ nemesisId, upgraded, expansionId }) =>
        nemesisId === undefined && !upgraded && collection.has(expansionId),
    ),
  );
