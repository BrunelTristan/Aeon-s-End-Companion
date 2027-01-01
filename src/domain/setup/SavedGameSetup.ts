import type { Catalog } from '@domain/catalog/Catalog';
import { findDifficultyMode } from '@domain/catalog/DifficultyMode';
import type { MarketSlot } from '@domain/market/MarketPreset';
import type { GameSetup } from './GameSetup';
import type { SetupChoices } from './SetupChoices';

/**
 * A drawn game kept between page loads, by ids only. The catalogue gives the content back,
 * so card texts and names are always those of the current catalogue, never an old copy.
 */
export interface SavedGameSetup {
  readonly choices: SetupChoices;
  readonly market: readonly { readonly slot: MarketSlot; readonly cardId: string }[];
  readonly nemesisId: string;
  readonly mageIds: readonly string[];
}

export function saveGameSetup(setup: GameSetup): SavedGameSetup {
  return {
    choices: setup.choices,
    market: setup.market.map(({ slot, card }) => ({ slot, cardId: card.id })),
    nemesisId: setup.nemesis.id,
    mageIds: setup.mages.map((mage) => mage.id),
  };
}

function byId<T extends { readonly id: string }>(items: readonly T[]): ReadonlyMap<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}

/** The saved game with the catalogue's content, or null when the catalogue no longer has part of it. */
export function restoreGameSetup(saved: SavedGameSetup, catalog: Catalog): GameSetup | null {
  const cards = byId(catalog.cards);
  const mages = byId(catalog.mages);
  const nemesis = byId(catalog.nemeses).get(saved.nemesisId);

  const market = saved.market.map(({ slot, cardId }) => {
    const card = cards.get(cardId);
    return card && { slot, card };
  });
  const seated = saved.mageIds.map((id) => mages.get(id));

  if (!nemesis || market.some((pile) => !pile) || seated.some((mage) => !mage)) return null;
  return {
    // Missing from the games kept before the app had this choice.
    choices: {
      ...saved.choices,
      difficultyMode: findDifficultyMode(saved.choices.difficultyMode),
    },
    market: market.filter((pile) => pile !== undefined),
    nemesis,
    mages: seated.filter((mage) => mage !== undefined),
  };
}
