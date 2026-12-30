import type { PlayerCard } from '@domain/catalog/PlayerCard';
import type { CardType } from '@domain/catalog/SupplyCard';

/** The copies of one card in a hand. */
export interface HandGroup {
  readonly card: PlayerCard;
  readonly count: number;
  /** Place in the hand of one of the copies: they are all the same. */
  readonly index: number;
}

const TYPE_ORDER: readonly CardType[] = ['spell', 'relic', 'gem'];

/**
 * A hand in the order in which it is shown: the highest cost first, then spells, relics and gems,
 * then the cards that are not in every deck. The copies of a card are together.
 */
export function groupHand(
  hand: readonly string[],
  find: (cardId: string) => PlayerCard | undefined,
): HandGroup[] {
  const groups = new Map<string, HandGroup>();
  hand.forEach((cardId, index) => {
    const card = find(cardId);
    if (!card) return;
    const known = groups.get(cardId);
    groups.set(cardId, known ? { ...known, count: known.count + 1 } : { card, count: 1, index });
  });
  return [...groups.values()].sort(
    ({ card: a }, { card: b }) =>
      b.cost - a.cost ||
      TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
      Number(a.isStarter ?? false) - Number(b.isStarter ?? false) ||
      // Keeps every card in its place when another one leaves the hand.
      a.id.localeCompare(b.id),
  );
}
