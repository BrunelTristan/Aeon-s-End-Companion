import type { Catalog } from './Catalog';
import { SIDE_PILE_TYPES, type SidePileType } from './Nemesis';
import { CARD_TYPES, type CardType, type SupplyCard } from './SupplyCard';

/** The type of a card of the players, those that a nemesis gives them included. */
export type PlayerCardType = CardType | SidePileType;

/** Any card that can be in the hand, the deck or the discard pile of a mage. */
export type PlayerCard = Omit<SupplyCard, 'expansionId' | 'type'> & {
  readonly type: PlayerCardType;
  /** Crystal and Spark, which every mage has. */
  readonly isStarter?: boolean;
};

/** Where the cards of the players come from. */
export type PlayerCardSource = Pick<
  Catalog,
  'starterCards' | 'mageCards' | 'cards' | 'nemesisCards'
>;

/** Every card that the players can have: starter cards, unique cards, the market, then what a nemesis gives. */
export const playerCards = ({
  starterCards,
  mageCards,
  cards,
  nemesisCards,
}: PlayerCardSource): readonly PlayerCard[] => [
  ...starterCards.map((card) => ({ ...card, isStarter: true })),
  // Abilities, minions, treasures and upgrades never go in a hand or a deck.
  ...mageCards.flatMap(({ id, type, name, text, cost = 0 }) => {
    const cardType = CARD_TYPES.find((known) => known === type);
    return cardType ? [{ id, type: cardType, name, text, cost }] : [];
  }),
  ...cards,
  // The rules say that they cost 0.
  ...nemesisCards.flatMap(({ id, type, name, text }) => {
    const cardType = SIDE_PILE_TYPES.find((known) => known === type);
    return cardType ? [{ id, type: cardType, name, text, cost: 0 }] : [];
  }),
];
