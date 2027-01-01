import { useMemo } from 'react';
import type { Battle, CardDestruction, LifeTarget, SideGainPlace } from '@domain/battle/Battle';
import type { BattleAction, BattleCounter } from '@domain/battle/BattleAction';
import { rememberAction } from '@domain/battle/BattleHistory';
import type { BreachAction } from '@domain/battle/Breach';
import type { GainPlace, MageCardMove, PreppedSpell } from '@domain/battle/MageCards';
import type { PileEnd } from '@domain/battle/ExtraPile';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import type { DeckPlace } from '@domain/turn-order/TurnOrderPiles';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { navigateAbove } from '@presentation/navigation/router';
import { useGameStore } from './gameStore';
import { usePreferencesStore } from './preferencesStore';

/** What the players can do once the game starts. Each action calls one use case. */
export function useBattleActions() {
  const {
    startGame,
    drawTurn,
    choosePlayer,
    showTurnCards,
    moveTurnCard,
    discardTurnCard,
    returnTurnCard,
    changeLife,
    changeMarketPile,
    changeNemesisTokens,
    loseSideCardTokens,
    resolveSideBoard,
    changeCharges,
    activatePower,
    changeBreach,
    moveMageCard,
    prepSpell,
    castSpell,
    destroyMageCard,
    gainCard,
    moveGainedCard,
    gainSideCard,
    sufferEmptySidePile,
    putOnExtraPile,
    moveExtraPileCard,
    removeExtraPileCard,
    sufferEmptyMarketPile,
    lookAtDecks,
    drawMageCard,
    refillHand,
    shuffleMageDeck,
    resolveNemesisCard,
    changeNemesisCard,
    discardNemesisCard,
    discardTopNemesisCard,
    returnNemesisCard,
    showNemesisCard,
    moveNemesisCard,
    putNemesisCardOnDeck,
    undoAction,
  } = useDependencies();

  return useMemo(() => {
    const store = useGameStore.getState;

    /** Every action goes through here, so that all of them can be undone. */
    const act = (action: BattleAction, change: (battle: Battle) => Battle): void => {
      const { battle, pastActions } = store();
      if (!battle) return;
      const after = change(battle);
      store().setBattle(after, rememberAction(pastActions, { action, before: battle }, after));
    };
    const count = (counter: BattleCounter, change: (battle: Battle) => Battle): void =>
      act({ kind: 'count', counter }, change);

    return {
      /** Starts the drawn game. Going back from it leads to the main page, not to the choices. */
      start: async (): Promise<void> => {
        const { setup } = store();
        if (!setup) return;
        store().setFailure(null);
        const battle = await startGame.execute(setup);
        // Another game may have been drawn meanwhile.
        if (store().setup !== setup) return;
        store().setBattle(battle);
        navigateAbove('home', 'play');
      },
      drawTurn: () =>
        act({ kind: 'drawTurn' }, (battle) =>
          drawTurn.execute(battle, !usePreferencesStore.getState().nemesisCards),
        ),
      choosePlayer: (seat: number) =>
        act({ kind: 'choosePlayer', seat }, (battle) => choosePlayer.execute(battle, seat)),
      showTurnCards: (which: number | 'all') =>
        act({ kind: 'showTurnCards', which }, (battle) => showTurnCards.execute(battle, which)),
      moveTurnCard: (from: number, to: number) =>
        act({ kind: 'moveTurnCard' }, (battle) => moveTurnCard.execute(battle, from, to)),
      discardTurnCard: (index: number) =>
        act({ kind: 'discardTurnCard', index }, (battle) => discardTurnCard.execute(battle, index)),
      returnTurnCard: (index: number, place: DeckPlace) =>
        act({ kind: 'returnTurnCard', index, place }, (battle) =>
          returnTurnCard.execute(battle, index, place),
        ),
      changeLife: (target: LifeTarget, change: number) =>
        count({ of: 'life', target }, (battle) => changeLife.execute(battle, target, change)),
      changeMarketPile: (index: number, change: number) =>
        count({ of: 'pileCards', index }, (battle) =>
          changeMarketPile.execute(battle, index, change),
        ),
      changeNemesisTokens: (change: number) =>
        count({ of: 'nemesisTokens' }, (battle) => changeNemesisTokens.execute(battle, change)),
      loseSideCardTokens: () =>
        act({ kind: 'loseSideCardTokens' }, (battle) => loseSideCardTokens.execute(battle)),
      /** Does what the current line of the nemesis' side board says. */
      resolveSideBoard: (): void => {
        const board = store().setup?.nemesis.sideBoard;
        if (!board) return;
        act({ kind: 'resolveSideBoard' }, (battle) => resolveSideBoard.execute(battle, board));
      },
      changeCharges: (seat: number, change: number) =>
        count({ of: 'charges', seat }, (battle) => changeCharges.execute(battle, seat, change)),
      activatePower: (seat: number) =>
        act({ kind: 'activatePower', seat }, (battle) => activatePower.execute(battle, seat)),
      changeBreach: (seat: number, index: number, action: BreachAction) =>
        act({ kind: 'changeBreach', seat, index, action }, (battle) =>
          changeBreach.execute(battle, seat, index, action),
        ),
      moveMageCard: (seat: number, move: MageCardMove, index: number) =>
        act({ kind: 'moveMageCard', seat, move, index }, (battle) =>
          moveMageCard.execute(battle, seat, move, index),
        ),
      prepSpell: (seat: number, index: number, breaches: PreppedSpell['breaches']) =>
        act({ kind: 'prepSpell', seat, index, breaches }, (battle) =>
          prepSpell.execute(battle, seat, index, breaches),
        ),
      castSpell: (seat: number, index: number) =>
        act({ kind: 'castSpell', seat, index }, (battle) => castSpell.execute(battle, seat, index)),
      destroyMageCard: (destruction: CardDestruction) =>
        act({ kind: 'destroyMageCard', ...destruction }, (battle) =>
          destroyMageCard.execute(battle, destruction),
        ),
      /** Gives a card of the market to a mage, given the place of its pile; null for the extra pile. It goes to their discard pile. */
      gainCard: (seat: number, index: number | null): void => {
        const { setup, battle: current } = store();
        const cardId =
          index === null ? current?.extraPile?.cards[0] : setup?.market[index]?.card.id;
        if (cardId === undefined) return;
        const gain = { seat, index, cardId, place: 'discarded' } as const;
        act({ kind: 'gainCard', ...gain }, (battle) => gainCard.execute(battle, gain));
      },
      /** Sends the card that was just gained to another place. */
      moveGainedCard: (place: GainPlace): void => {
        const moved = moveGainedCard.execute(store().pastActions, place);
        if (moved) store().setBattle(moved.battle, moved.history);
      },
      /** Gives the next card of the side pile to a mage. */
      gainSideCard: (seat: number, place: SideGainPlace) =>
        act({ kind: 'gainSideCard', seat, place }, (battle) =>
          gainSideCard.execute(battle, { seat, place }),
        ),
      sufferEmptySidePile: () =>
        act({ kind: 'sufferEmptySidePile' }, (battle) => sufferEmptySidePile.execute(battle)),
      /** Moves a card to the extra pile, given the place of its pile in the market. */
      putOnExtraPile: (index: number): void => {
        const cardId = store().setup?.market[index]?.card.id;
        if (cardId === undefined) return;
        const put = { index, cardId, end: 'last' } as const;
        act({ kind: 'putOnExtraPile', ...put }, (battle) => putOnExtraPile.execute(battle, put));
      },
      /** Sends the card that was just put on the extra pile to one of its ends. */
      moveExtraPileCard: (end: PileEnd): void => {
        const moved = moveExtraPileCard.execute(store().pastActions, end);
        if (moved) store().setBattle(moved.battle, moved.history);
      },
      removeExtraPileCard: () =>
        count({ of: 'extraPile' }, (battle) => removeExtraPileCard.execute(battle)),
      sufferEmptyMarketPile: (index: number) =>
        act({ kind: 'sufferEmptyMarketPile', index }, (battle) =>
          sufferEmptyMarketPile.execute(battle, index),
        ),
      /** Gets the next cards of these mages ready to be shown. */
      lookAtDecks: (seats: readonly number[], count: number) =>
        act({ kind: 'lookAtDecks' }, (battle) => lookAtDecks.execute(battle, seats, count)),
      drawMageCard: (seat: number) =>
        act({ kind: 'drawMageCard', seat }, (battle) => drawMageCard.execute(battle, seat)),
      refillHand: (seat: number) =>
        act({ kind: 'refillHand', seat }, (battle) => refillHand.execute(battle, seat)),
      shuffleMageDeck: (seat: number) =>
        act({ kind: 'shuffleMageDeck', seat }, (battle) => shuffleMageDeck.execute(battle, seat)),
      nextCard: () => act({ kind: 'nextCard' }, (battle) => resolveNemesisCard.execute(battle)),
      changeCard: (index: number, counter: CardCounter, change: number) =>
        count({ of: 'card', index, counter }, (battle) =>
          changeNemesisCard.execute(battle, index, counter, change),
        ),
      discardCard: (index: number) =>
        act({ kind: 'discardCard', index }, (battle) => discardNemesisCard.execute(battle, index)),
      discardTopCard: () =>
        act({ kind: 'discardTopCard' }, (battle) => discardTopNemesisCard.execute(battle)),
      returnCard: (index: number) =>
        act({ kind: 'returnCard', index }, (battle) => returnNemesisCard.execute(battle, index)),
      showDeckCard: (index: number) =>
        act({ kind: 'showDeckCard', index }, (battle) => showNemesisCard.execute(battle, index)),
      moveDeckCard: (from: number, to: number) =>
        act({ kind: 'moveDeckCard' }, (battle) => moveNemesisCard.execute(battle, from, to)),
      putOnDeck: (index: number) =>
        act({ kind: 'putOnDeck', index }, (battle) => putNemesisCardOnDeck.execute(battle, index)),
      undo: (): void => {
        const undone = undoAction.execute(store().pastActions);
        if (undone) store().setBattle(undone.battle, undone.history);
      },
    };
  }, [
    startGame,
    drawTurn,
    choosePlayer,
    showTurnCards,
    moveTurnCard,
    discardTurnCard,
    returnTurnCard,
    changeLife,
    changeMarketPile,
    changeNemesisTokens,
    loseSideCardTokens,
    resolveSideBoard,
    changeCharges,
    activatePower,
    changeBreach,
    moveMageCard,
    prepSpell,
    castSpell,
    destroyMageCard,
    gainCard,
    moveGainedCard,
    gainSideCard,
    sufferEmptySidePile,
    putOnExtraPile,
    moveExtraPileCard,
    removeExtraPileCard,
    sufferEmptyMarketPile,
    lookAtDecks,
    drawMageCard,
    refillHand,
    shuffleMageDeck,
    resolveNemesisCard,
    changeNemesisCard,
    discardNemesisCard,
    discardTopNemesisCard,
    returnNemesisCard,
    showNemesisCard,
    moveNemesisCard,
    putNemesisCardOnDeck,
    undoAction,
  ]);
}
