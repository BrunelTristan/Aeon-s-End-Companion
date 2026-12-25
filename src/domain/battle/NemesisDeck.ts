import type { NemesisCard, NemesisDeckHalf } from '@domain/catalog/NemesisCard';
import type { PlayerCount } from '@domain/setup/SetupChoices';
import type { RandomSource } from '@domain/shared/RandomSource';
import { failure, success, type Result } from '@domain/shared/Result';
import { shuffle } from '@domain/shared/shuffle';

/** A nemesis deck, face down, next card first: all of tier 1, then tier 2, then tier 3. */
export interface NemesisDeck {
  /** Which of the two decks this is, for a nemesis that has two. */
  readonly half?: NemesisDeckHalf;
  readonly cards: readonly NemesisCard[];
}

export interface NemesisDeckFailure {
  readonly reason: 'not-enough-basic-cards';
  readonly tier: DeckTier;
  readonly needed: number;
  readonly available: number;
}

export const DECK_TIERS = [1, 2, 3] as const;
export type DeckTier = (typeof DECK_TIERS)[number];

export type CardsPerTier = Readonly<Record<DeckTier, number>>;

/** Every nemesis brings this many of its own cards per tier; one with more uses some at random. */
const OWN_CARDS_PER_TIER = 3;

/** The basic cards added to the nemesis's own, from the rulebook. */
const BASIC_CARDS: Readonly<Record<PlayerCount, CardsPerTier>> = {
  1: { 1: 1, 2: 3, 3: 7 },
  2: { 1: 3, 2: 5, 3: 7 },
  3: { 1: 5, 2: 6, 3: 7 },
  4: { 1: 8, 2: 7, 3: 7 },
};

/** A nemesis with two decks (Paradox of Myth and Bone) uses its own cards only: this many in each. */
const HALF_DECK_CARDS: Readonly<Record<PlayerCount, CardsPerTier>> = {
  1: { 1: 2, 2: 3, 3: 5 },
  2: { 1: 3, 2: 4, 3: 5 },
  3: { 1: 4, 2: 5, 3: 5 },
  4: { 1: 5, 2: 5, 3: 5 },
};

const pick = (
  cards: readonly NemesisCard[],
  tier: DeckTier,
  count: number,
  random: RandomSource,
): NemesisCard[] =>
  shuffle(
    cards.filter((card) => card.tier === tier),
    random,
  ).slice(0, count);

/**
 * Builds the deck of a nemesis, or its two decks. Each tier is shuffled on its own, and the tiers
 * are stacked in order.
 *
 * @param ownCards the cards of this nemesis; its side cards (tier 0) are left out
 * @param basicCards the basic cards the players own, without upgraded ones
 */
export function buildNemesisDecks(
  ownCards: readonly NemesisCard[],
  basicCards: readonly NemesisCard[],
  playerCount: PlayerCount,
  random: RandomSource,
): Result<readonly NemesisDeck[], NemesisDeckFailure> {
  const halves = new Set(ownCards.flatMap(({ half }) => (half ? [half] : [])));
  if (halves.size > 0) {
    return success(
      [...halves].map((half) => {
        const cards = ownCards.filter((card) => card.half === half);
        return {
          half,
          cards: DECK_TIERS.flatMap((tier) =>
            pick(cards, tier, HALF_DECK_CARDS[playerCount][tier], random),
          ),
        };
      }),
    );
  }

  const deck: NemesisCard[] = [];
  for (const tier of DECK_TIERS) {
    const needed = BASIC_CARDS[playerCount][tier];
    const basics = pick(basicCards, tier, needed, random);
    if (basics.length < needed) {
      return failure({
        reason: 'not-enough-basic-cards',
        tier,
        needed,
        available: basics.length,
      });
    }
    deck.push(...shuffle([...pick(ownCards, tier, OWN_CARDS_PER_TIER, random), ...basics], random));
  }
  return success([{ cards: deck }]);
}
