import type { CardType, SupplyCard } from '@domain/catalog/SupplyCard';
import { pickOne } from '@domain/shared/pickOne';
import type { RandomSource } from '@domain/shared/RandomSource';
import { failure, success, type Result } from '@domain/shared/Result';
import { shuffle } from '@domain/shared/shuffle';
import { slotAccepts, type MarketPreset, type MarketSlot } from './MarketPreset';

/** One market pile: the slot rule it was drawn for, and the card. */
export interface MarketPile {
  readonly slot: MarketSlot;
  readonly card: SupplyCard;
}

export type Market = readonly MarketPile[];

export type MarketFailure =
  /** No card of the collection fits this slot at all. */
  | { readonly reason: 'no-card-for-slot'; readonly slot: MarketSlot }
  /** Each slot has candidates, but there are not enough different cards of this type for all of them. */
  | { readonly reason: 'not-enough-cards'; readonly type: CardType }
  /** Re-drawing a pile: every other card that fits the slot is already in the market or banned. */
  | { readonly reason: 'no-other-card'; readonly slot: MarketSlot };

/**
 * Returns the slots that cannot get a card of their own (maximum bipartite matching, Kuhn's algorithm).
 * An empty result means every slot can be filled with a different card.
 */
function unfillableSlots(
  candidates: readonly (readonly SupplyCard[])[],
  taken: ReadonlySet<string>,
): number[] {
  const holder = new Map<string, number>();
  const assign = (slot: number, visited: Set<string>): boolean => {
    for (const card of candidates[slot] ?? []) {
      if (taken.has(card.id) || visited.has(card.id)) continue;
      visited.add(card.id);
      const current = holder.get(card.id);
      if (current === undefined || assign(current, visited)) {
        holder.set(card.id, slot);
        return true;
      }
    }
    return false;
  };
  return candidates.flatMap((_, slot) => (assign(slot, new Set()) ? [] : [slot]));
}

/**
 * Draws a market for the preset: one different card per slot, each matching its slot's type and cost.
 * Fails with a reason when the cards cannot satisfy the preset.
 */
export function drawMarket(
  preset: MarketPreset,
  cards: readonly SupplyCard[],
  random: RandomSource,
): Result<Market, MarketFailure> {
  const { slots } = preset;
  const candidates = slots.map((slot) =>
    shuffle(
      cards.filter((card) => slotAccepts(slot, card)),
      random,
    ),
  );

  const emptySlot = slots.find((_, index) => candidates[index]?.length === 0);
  if (emptySlot) return failure({ reason: 'no-card-for-slot', slot: emptySlot });

  const notEnough = (slotIndex: number) =>
    failure({ reason: 'not-enough-cards' as const, type: (slots[slotIndex] as MarketSlot).type });

  const [firstUnfillable] = unfillableSlots(candidates, new Set());
  if (firstUnfillable !== undefined) return notEnough(firstUnfillable);

  // Fill slots in order, each with a random card that still lets the remaining slots be filled.
  const taken = new Set<string>();
  const piles: MarketPile[] = [];
  for (const [index, slot] of slots.entries()) {
    const rest = candidates.slice(index + 1);
    const card = candidates[index]?.find(
      ({ id }) => !taken.has(id) && unfillableSlots(rest, new Set([...taken, id])).length === 0,
    );
    if (!card) return notEnough(index);
    taken.add(card.id);
    piles.push({ slot, card });
  }
  return success(piles);
}

/** Replaces the card of one pile with another card that fits the same slot and is not in the market. */
export function redrawPile(
  market: Market,
  index: number,
  cards: readonly SupplyCard[],
  random: RandomSource,
): Result<Market, MarketFailure> {
  const pile = market[index];
  if (!pile) throw new RangeError(`No market pile at index ${index}`);
  const inMarket = new Set(market.map(({ card }) => card.id));
  const card = pickOne(
    cards.filter((candidate) => slotAccepts(pile.slot, candidate) && !inMarket.has(candidate.id)),
    random,
  );
  if (!card) return failure({ reason: 'no-other-card', slot: pile.slot });
  return success(
    market.map((current, position) => (position === index ? { ...current, card } : current)),
  );
}
