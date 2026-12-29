import type { CardInPlay } from '@domain/battle/NemesisPlay';

/** A card to show, or how many cards are hidden at this place. */
export type PileEntry<T> = { readonly card: T } | { readonly hidden: number };

/**
 * Keeps only the most recent card of each type, in the order of the pile.
 *
 * @param cards the most recent card first
 */
export function collapsePile<T extends { readonly type: CardInPlay['type'] }>(
  cards: readonly T[],
): PileEntry<T>[] {
  const entries: PileEntry<T>[] = [];
  const seen = new Set<CardInPlay['type']>();
  let hidden = 0;
  for (const card of cards) {
    if (seen.has(card.type)) {
      hidden++;
      continue;
    }
    seen.add(card.type);
    if (hidden > 0) entries.push({ hidden });
    hidden = 0;
    entries.push({ card });
  }
  if (hidden > 0) entries.push({ hidden });
  return entries;
}
