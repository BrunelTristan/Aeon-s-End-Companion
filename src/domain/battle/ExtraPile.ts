import type { LocalizedText } from '@domain/shared/Language';
import type { ExtraPileRule, ExtraPileType } from '@domain/catalog/Nemesis';
import type { Market } from '@domain/market/MarketSolver';
import { EMPTY_DECK_ATTACK } from './NemesisPlay';

/** One more pile of the market, made of the cards that the nemesis takes from the others. */
export interface ExtraPile {
  readonly rule: ExtraPileRule;
  /** By id, the last card put on it first: the only one that the mages can gain. */
  readonly cards: readonly string[];
  /**
   * The cards of the market that the players still have to put in it before the first turn, in the
   * order they choose. Empty once it is done, for the rest of the game.
   */
  readonly missing: readonly string[];
}

/** Both ends of the pile. A card becomes the last one, except while the players set the game up. */
export type PileEnd = 'last' | 'first';

/** The cards of the market that start in the pile: the most expensive one first, under the others. */
const startingCards = ({ startsWith }: ExtraPileRule, market: Market) =>
  market
    .map(({ card }) => card)
    .filter(({ type }) => type === startsWith)
    .toSorted((one, other) => one.cost - other.cost);

/**
 * The extra pile of a nemesis, when the game starts; null when it has none. When two of its first
 * cards have the same cost, their order is a choice of the players: it starts empty.
 */
export const createExtraPile = (
  rule: ExtraPileRule | undefined,
  market: Market,
): ExtraPile | null => {
  if (!rule) return null;
  const starting = startingCards(rule, market);
  const ids = starting.map(({ id }) => id);
  const isChoice = new Set(starting.map(({ cost }) => cost)).size < starting.length;
  return isChoice ? { rule, cards: [], missing: ids } : { rule, cards: ids, missing: [] };
};

/** The players still have to fill the pile before the first turn. Nothing leaves it until then. */
export const awaitsFirstCards = (pile: ExtraPile | null): boolean =>
  pile !== null && pile.missing.length > 0;

/** Whether a card of the market can go to the pile now: before the first turn, one of each. */
export const acceptsCard = (pile: ExtraPile, cardId: string): boolean =>
  !awaitsFirstCards(pile) || pile.missing.includes(cardId);

export const putOnPile = (pile: ExtraPile, cardId: string, end: PileEnd): ExtraPile => ({
  ...pile,
  cards: end === 'last' ? [cardId, ...pile.cards] : [...pile.cards, cardId],
  missing: pile.missing.filter((id) => id !== cardId),
});

/** What the English text of a card says when it fills the pile. An Unleash does it too. */
const FILLING_WORDS: Readonly<Record<ExtraPileType, RegExp>> = { devoured: /\b(Devour|Unleash)/ };

/** Whether a nemesis card puts cards on the pile, itself or with an Unleash. */
export const fillsExtraPile = (
  { rule }: ExtraPile,
  card: { readonly id: string; readonly text: LocalizedText },
): boolean =>
  // The attack of an empty deck unleashes, but its text is not in the catalogue.
  card.id === EMPTY_DECK_ATTACK.cardId || FILLING_WORDS[rule.type].test(card.text.en);
