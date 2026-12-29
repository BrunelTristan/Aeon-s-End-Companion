import { useMemo } from 'react';
import type { Battle, LifeTarget } from '@domain/battle/Battle';
import type { BreachAction } from '@domain/battle/Breach';
import type { CardCounter } from '@domain/battle/NemesisPlay';
import type { DeckPlace } from '@domain/turn-order/TurnOrderPiles';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { navigate } from '@presentation/navigation/router';
import { useGameStore } from './gameStore';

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
    changeCharges,
    activatePower,
    changeBreach,
    resolveNemesisCard,
    changeNemesisCard,
    discardNemesisCard,
    discardTopNemesisCard,
    returnNemesisCard,
    showNemesisCard,
    moveNemesisCard,
    putNemesisCardOnDeck,
  } = useDependencies();

  return useMemo(() => {
    const store = useGameStore.getState;

    const update = (change: (battle: Battle) => Battle): void => {
      const { battle } = store();
      if (battle) store().setBattle(change(battle));
    };

    return {
      /** Starts the drawn game. It takes the drawn game's place in the history: quitting skips it. */
      start: async (): Promise<void> => {
        const { setup } = store();
        if (!setup) return;
        store().setFailure(null);
        const battle = await startGame.execute(setup);
        // Another game may have been drawn meanwhile.
        if (store().setup !== setup) return;
        store().setBattle(battle);
        navigate('play', { replace: true });
      },
      drawTurn: () => update((battle) => drawTurn.execute(battle)),
      choosePlayer: (seat: number) => update((battle) => choosePlayer.execute(battle, seat)),
      showTurnCards: (which: number | 'all') =>
        update((battle) => showTurnCards.execute(battle, which)),
      moveTurnCard: (from: number, to: number) =>
        update((battle) => moveTurnCard.execute(battle, from, to)),
      discardTurnCard: (index: number) =>
        update((battle) => discardTurnCard.execute(battle, index)),
      returnTurnCard: (index: number, place: DeckPlace) =>
        update((battle) => returnTurnCard.execute(battle, index, place)),
      changeLife: (target: LifeTarget, change: number) =>
        update((battle) => changeLife.execute(battle, target, change)),
      changeMarketPile: (index: number, change: number) =>
        update((battle) => changeMarketPile.execute(battle, index, change)),
      changeNemesisTokens: (change: number) =>
        update((battle) => changeNemesisTokens.execute(battle, change)),
      loseSideCardTokens: () => update((battle) => loseSideCardTokens.execute(battle)),
      changeCharges: (seat: number, change: number) =>
        update((battle) => changeCharges.execute(battle, seat, change)),
      activatePower: (seat: number) => update((battle) => activatePower.execute(battle, seat)),
      changeBreach: (seat: number, index: number, action: BreachAction) =>
        update((battle) => changeBreach.execute(battle, seat, index, action)),
      nextCard: () => update((battle) => resolveNemesisCard.execute(battle)),
      changeCard: (index: number, counter: CardCounter, change: number) =>
        update((battle) => changeNemesisCard.execute(battle, index, counter, change)),
      discardCard: (index: number) => update((battle) => discardNemesisCard.execute(battle, index)),
      discardTopCard: () => update((battle) => discardTopNemesisCard.execute(battle)),
      returnCard: (index: number) => update((battle) => returnNemesisCard.execute(battle, index)),
      showDeckCard: (index: number) => update((battle) => showNemesisCard.execute(battle, index)),
      moveDeckCard: (from: number, to: number) =>
        update((battle) => moveNemesisCard.execute(battle, from, to)),
      putOnDeck: (index: number) => update((battle) => putNemesisCardOnDeck.execute(battle, index)),
      quit: () => store().setBattle(null),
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
    changeCharges,
    activatePower,
    changeBreach,
    resolveNemesisCard,
    changeNemesisCard,
    discardNemesisCard,
    discardTopNemesisCard,
    returnNemesisCard,
    showNemesisCard,
    moveNemesisCard,
    putNemesisCardOnDeck,
  ]);
}
