import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Battle } from '@domain/battle/Battle';
import type { Catalog } from '@domain/catalog/Catalog';
import type { GameSetup, SetupFailure } from '@domain/setup/GameSetup';
import { restoreGameSetup, saveGameSetup, type SavedGameSetup } from '@domain/setup/SavedGameSetup';
import type { SetupChoices } from '@domain/setup/SetupChoices';

interface GameData {
  /** The Prepare screen's choices; null until loaded. */
  choices: SetupChoices | null;
  /** The last drawn game. */
  setup: GameSetup | null;
  /** The game drawn before the page was reloaded, waiting for the catalogue to be restored. */
  saved: SavedGameSetup | null;
  /** The game being played with the drawn setup; null before it starts. */
  battle: Battle | null;
  /** Why the last draw or re-draw failed. */
  failure: SetupFailure | null;
  busy: boolean;
}

interface GameState extends GameData {
  setChoices: (choices: SetupChoices | null) => void;
  setSetup: (setup: GameSetup) => void;
  setBattle: (battle: Battle | null) => void;
  setFailure: (failure: SetupFailure | null) => void;
  setBusy: (busy: boolean) => void;
  /** Gives back the game drawn before the reload, with the content of the loaded catalogue. */
  restore: (catalog: Catalog) => void;
}

export const INITIAL_GAME: GameData = {
  choices: null,
  setup: null,
  saved: null,
  battle: null,
  failure: null,
  busy: false,
};

/** `battle` is missing from what the versions before the play screen kept. */
type Persisted = Pick<GameData, 'saved'> & Partial<Pick<GameData, 'battle'>>;

/** Version 1 kept the whole drawn game, card texts included: they went stale when the catalogue changed. */
function migrate(persisted: unknown, version: number): Persisted {
  if (version === 1) {
    try {
      const { setup } = persisted as { setup: GameSetup | null };
      return { saved: setup ? saveGameSetup(setup) : null };
    } catch {
      return { saved: null };
    }
  }
  return persisted as Persisted;
}

/**
 * What the Prepare, game and play screens show. The drawn game (by ids) and the game being played
 * are kept for the browser session, so they survive a reload.
 */
export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      ...INITIAL_GAME,
      setChoices: (choices) => set({ choices }),
      setSetup: (setup) => set({ setup, saved: null, battle: null, failure: null }),
      setBattle: (battle) => set({ battle }),
      setFailure: (failure) => set({ failure }),
      setBusy: (busy) => set({ busy }),
      restore: (catalog) =>
        set(({ setup, saved, battle }) => {
          if (setup || !saved) return { saved: null };
          try {
            const restored = restoreGameSetup(saved, catalog);
            return { setup: restored, saved: null, battle: restored && battle };
          } catch {
            return { saved: null, battle: null };
          }
        }),
    }),
    {
      name: 'aec-game',
      version: 2,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ setup, saved, battle }): Persisted => ({
        saved: setup ? saveGameSetup(setup) : saved,
        battle,
      }),
      migrate,
    },
  ),
);
