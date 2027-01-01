import type { DeckPlace } from '@domain/turn-order/TurnOrderPiles';
import type { Battle, CardGain, ExtraPilePut, LifeTarget, SideCardGain } from './Battle';
import type { BreachAction } from './Breach';
import type { DestroyZone, MageCardMove, PreppedSpell } from './MageCards';
import type { CardCounter } from './NemesisPlay';

/** A number that the players change one by one. Seats and places are indexes. */
export type BattleCounter =
  | { readonly of: 'life'; readonly target: LifeTarget }
  | { readonly of: 'charges'; readonly seat: number }
  | { readonly of: 'pileCards'; readonly index: number }
  | { readonly of: 'extraPile' }
  | { readonly of: 'nemesisTokens' }
  /** On a nemesis card, given its place in play. */
  | { readonly of: 'card'; readonly index: number; readonly counter: CardCounter };

/** What the players did. Places are those of the game before the action. */
export type BattleAction =
  | { readonly kind: 'count'; readonly counter: BattleCounter }
  | { readonly kind: 'loseSideCardTokens' }
  | { readonly kind: 'resolveSideBoard' }
  | { readonly kind: 'activatePower'; readonly seat: number }
  | {
      readonly kind: 'changeBreach';
      readonly seat: number;
      readonly index: number;
      readonly action: BreachAction;
    }
  | {
      readonly kind: 'moveMageCard';
      readonly seat: number;
      readonly move: MageCardMove;
      readonly index: number;
    }
  | {
      readonly kind: 'prepSpell';
      readonly seat: number;
      readonly index: number;
      readonly breaches: PreppedSpell['breaches'];
    }
  | { readonly kind: 'castSpell'; readonly seat: number; readonly index: number }
  | {
      readonly kind: 'destroyMageCard';
      readonly seat: number;
      readonly from: DestroyZone;
      readonly index: number;
    }
  | ({ readonly kind: 'gainCard' } & CardGain)
  | ({ readonly kind: 'gainSideCard' } & SideCardGain)
  | { readonly kind: 'sufferEmptySidePile' }
  | ({ readonly kind: 'putOnExtraPile' } & ExtraPilePut)
  | { readonly kind: 'sufferEmptyMarketPile'; readonly index: number }
  /** Looking at cards only counts as an action when it turns a discard pile over. */
  | { readonly kind: 'lookAtDecks' }
  | { readonly kind: 'drawMageCard'; readonly seat: number }
  | { readonly kind: 'refillHand'; readonly seat: number }
  | { readonly kind: 'drawTurn' }
  | { readonly kind: 'choosePlayer'; readonly seat: number }
  | { readonly kind: 'showTurnCards'; readonly which: number | 'all' }
  | { readonly kind: 'moveTurnCard' }
  | { readonly kind: 'discardTurnCard'; readonly index: number }
  | { readonly kind: 'returnTurnCard'; readonly index: number; readonly place: DeckPlace }
  | { readonly kind: 'nextCard' }
  | { readonly kind: 'discardCard'; readonly index: number }
  | { readonly kind: 'discardTopCard' }
  | { readonly kind: 'returnCard'; readonly index: number }
  | { readonly kind: 'showDeckCard'; readonly index: number }
  | { readonly kind: 'moveDeckCard' }
  | { readonly kind: 'putOnDeck'; readonly index: number };

function lifeOf(battle: Battle, target: LifeTarget): number | null | undefined {
  switch (target.kind) {
    case 'gravehold':
      return battle.graveholdLife;
    case 'nemesis':
      return battle.nemesisLife;
    case 'mage':
      return battle.mages[target.seat]?.life;
  }
}

/** What a counter shows now; 0 when there is nothing to count. */
export function countOf(battle: Battle, counter: BattleCounter): number {
  switch (counter.of) {
    case 'life':
      return lifeOf(battle, counter.target) ?? 0;
    case 'charges':
      return battle.mages[counter.seat]?.charges ?? 0;
    case 'pileCards':
      return battle.market[counter.index]?.count ?? 0;
    case 'extraPile':
      return battle.extraPile?.cards.length ?? 0;
    case 'nemesisTokens':
      return battle.nemesisTokens ?? 0;
    case 'card':
      return battle.nemesisCards?.inPlay[counter.index]?.[counter.counter] ?? 0;
  }
}
