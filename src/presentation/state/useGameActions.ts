import { useMemo } from 'react';
import type { GameSetup, SetupFailure } from '@domain/setup/GameSetup';
import type { SetupChoices } from '@domain/setup/SetupChoices';
import type { Result } from '@domain/shared/Result';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { navigate } from '@presentation/navigation/router';
import { useGameStore } from './gameStore';

/** What the Prepare and game screens can do. Each action calls one use case and stores its outcome. */
export function useGameActions() {
  const dependencies = useDependencies();

  return useMemo(() => {
    const store = useGameStore.getState;

    const apply = async (run: () => Promise<Result<GameSetup, SetupFailure>>): Promise<boolean> => {
      store().setBusy(true);
      try {
        const result = await run();
        if (result.ok) store().setSetup(result.value);
        else store().setFailure(result.error);
        return result.ok;
      } finally {
        store().setBusy(false);
      }
    };

    const withSetup = (run: (setup: GameSetup) => Promise<Result<GameSetup, SetupFailure>>) => {
      const { setup } = store();
      return setup ? apply(() => run(setup)) : Promise.resolve(false);
    };

    return {
      async loadChoices(): Promise<void> {
        store().setChoices(await dependencies.getSetupChoices.execute());
      },
      /** Changes the choices and remembers them at once. */
      updateChoices(update: (choices: SetupChoices) => SetupChoices): void {
        const { choices } = store();
        if (!choices) return;
        const next = update(choices);
        store().setChoices(next);
        store().setFailure(null);
        void dependencies.saveSetupChoices.execute(next);
      },
      /** Draws a game from the current choices and shows it. */
      async draw(choices: SetupChoices): Promise<void> {
        store().setFailure(null);
        const drawn = await apply(() => dependencies.drawGameSetup.execute(choices));
        if (drawn && window.location.hash !== '#/game') navigate('game');
      },
      redrawNemesis: () => withSetup((setup) => dependencies.redrawNemesis.execute(setup)),
      redrawMage: (seat: number) =>
        withSetup((setup) => dependencies.redrawMage.execute(setup, seat)),
      redrawPile: (index: number) =>
        withSetup((setup) => dependencies.redrawMarketPile.execute(setup, index)),
      banCard: (index: number) =>
        withSetup((setup) => dependencies.banMarketCard.execute(setup, index)),
      clearFailure: () => store().setFailure(null),
      /**
       * The collection changed: reload the choices so they only name owned content, and drop the
       * failure of the last draw, which may no longer be true.
       */
      forgetChoices(): void {
        store().setChoices(null);
        store().setFailure(null);
      },
    };
  }, [dependencies]);
}
