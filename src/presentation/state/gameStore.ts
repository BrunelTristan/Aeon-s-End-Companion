import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { knowsBattleCards, type Battle } from '@domain/battle/Battle';
import type { BattleHistory } from '@domain/battle/BattleHistory';
import type { Catalog } from '@domain/catalog/Catalog';
import type { GameSetup, SetupFailure } from '@domain/setup/GameSetup';
import { restoreGameSetup, saveGameSetup, type SavedGameSetup } from '@domain/setup/SavedGameSetup';
import type { SetupChoices } from '@domain/setup/SetupChoices';

interface GameData {
  /** The Prepare screen's choices; null until loaded. */
  choices: SetupChoices | null;
  /** The last drawn game. */
  setup: GameSetup | null;
  /** The game drawn before the app was closed or reloaded, waiting for the catalogue to be restored. */
  saved: SavedGameSetup | null;
  /** The game being played with the drawn setup; null before it starts. */
  battle: Battle | null;
  /** What the players did last in that game, which they can undo. */
  pastActions: BattleHistory;
  /** Why the last draw or re-draw failed. */
  failure: SetupFailure | null;
  busy: boolean;
}

interface GameState extends GameData {
  setChoices: (choices: SetupChoices | null) => void;
  setSetup: (setup: GameSetup) => void;
  /** Without past actions, there is nothing to undo: the game starts or ends. */
  setBattle: (battle: Battle | null, pastActions?: BattleHistory) => void;
  setFailure: (failure: SetupFailure | null) => void;
  setBusy: (busy: boolean) => void;
  /** Leaves no game at all, on the device either. */
  forget: () => void;
  /** Gives back the game kept on the device, with the content of the loaded catalogue. */
  restore: (catalog: Catalog) => void;
  /** Shows the drawn game with the texts of a catalogue that has one more language. */
  translate: (catalog: Catalog) => void;
}

export const INITIAL_GAME: GameData = {
  choices: null,
  setup: null,
  saved: null,
  battle: null,
  pastActions: [],
  failure: null,
  busy: false,
};

type Persisted = Pick<GameData, 'saved' | 'battle' | 'pastActions'>;

/**
 * What the main, Prepare, game and play screens show. The drawn game (by ids) and the game being
 * played are kept on the device, so the players can go on after closing the app.
 */
export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      ...INITIAL_GAME,
      setChoices: (choices) => set({ choices }),
      setSetup: (setup) =>
        set({ setup, saved: null, battle: null, pastActions: [], failure: null }),
      setBattle: (battle, pastActions = []) => set({ battle, pastActions }),
      setFailure: (failure) => set({ failure }),
      setBusy: (busy) => set({ busy }),
      forget: () => set(({ choices }) => ({ ...INITIAL_GAME, choices })),
      restore: (catalog) =>
        set(({ setup, saved, battle, pastActions }) => {
          if (setup || !saved) return { saved: null };
          try {
            const restored = restoreGameSetup(saved, catalog);
            // The cards are the same during the whole game, so this holds for its history too.
            const playable = restored && battle && knowsBattleCards(battle, catalog);
            const kept = playable ? { battle, pastActions } : { battle: null, pastActions: [] };
            return { setup: restored, saved: null, ...kept };
          } catch {
            return { saved: null, battle: null, pastActions: [] };
          }
        }),
      translate: (catalog) =>
        set(({ setup }) => ({
          setup: setup && (restoreGameSetup(saveGameSetup(setup), catalog) ?? setup),
        })),
    }),
    {
      name: 'aec-game',
      // Raise it when the shape of what is kept changes: a game kept by another version is forgotten.
      version: 21,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ setup, saved, battle, pastActions }): Persisted => ({
        saved: setup ? saveGameSetup(setup) : saved,
        battle,
        pastActions,
      }),
      migrate: (): Persisted => ({ saved: null, battle: null, pastActions: [] }),
    },
  ),
);
