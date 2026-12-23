import type { SupplyCard } from '@domain/catalog/SupplyCard';

/** Leaves out the cards the players never want to see in the market. */
export function withoutBanned(
  cards: readonly SupplyCard[],
  banned: ReadonlySet<string>,
): SupplyCard[] {
  return cards.filter(({ id }) => !banned.has(id));
}
