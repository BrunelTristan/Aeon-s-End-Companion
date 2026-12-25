import { useMemo } from 'react';
import type { Battle, LifeTarget } from '@domain/battle/Battle';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { navigate } from '@presentation/navigation/router';
import { useGameStore } from './gameStore';

/** What the players can do once the game starts. Each action calls one use case. */
export function useBattleActions() {
  const { startGame, drawTurn, changeLife } = useDependencies();

  return useMemo(() => {
    const store = useGameStore.getState;

    const update = (change: (battle: Battle) => Battle): void => {
      const { battle } = store();
      if (battle) store().setBattle(change(battle));
    };

    return {
      /** Starts the drawn game. It takes the drawn game's place in the history: quitting skips it. */
      start: (): void => {
        const { setup } = store();
        if (!setup) return;
        store().setFailure(null);
        store().setBattle(startGame.execute(setup));
        navigate('play', { replace: true });
      },
      drawTurn: () => update((battle) => drawTurn.execute(battle)),
      changeLife: (target: LifeTarget, change: number) =>
        update((battle) => changeLife.execute(battle, target, change)),
      quit: () => store().setBattle(null),
    };
  }, [startGame, drawTurn, changeLife]);
}
