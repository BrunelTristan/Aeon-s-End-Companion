import { CARD_TYPES, type SupplyCard } from './SupplyCard';
import type { Catalog } from './Catalog';

/** Any card that can be in the hand, the deck or the discard pile of a mage. */
export type PlayerCard = Omit<SupplyCard, 'expansionId'> & {
  /** Crystal and Spark, which every mage has. */
  readonly isStarter?: boolean;
};

/** Where the cards of the players come from. */
export type PlayerCardSource = Pick<Catalog, 'starterCards' | 'mageCards' | 'cards'>;

/** Every card that the players can have: starter cards, unique cards, then the market. */
export const playerCards = ({
  starterCards,
  mageCards,
  cards,
}: PlayerCardSource): readonly PlayerCard[] => [
  ...starterCards.map((card) => ({ ...card, isStarter: true })),
  // Abilities, minions, treasures and upgrades never go in a hand or a deck.
  ...mageCards.flatMap(({ id, type, name, text, cost = 0 }) => {
    const cardType = CARD_TYPES.find((known) => known === type);
    return cardType ? [{ id, type: cardType, name, text, cost }] : [];
  }),
  ...cards,
];
