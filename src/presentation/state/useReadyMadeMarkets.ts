import { useMemo } from 'react';
import type { Market } from '@domain/market/MarketSolver';
import {
  READY_MADE_MARKETS,
  readyMadePiles,
  type ReadyMadeMarket,
} from '@domain/market/readyMadeMarkets';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from './useCatalogNames';
import { useOwnedContent } from './useOwnedContent';

export interface OwnedReadyMadeMarket {
  readonly market: ReadyMadeMarket;
  readonly piles: Market;
  /** Its name, after that of its box when they come from several boxes. */
  readonly label: string;
}

/** The ready-made markets that the owned boxes can lay out. */
export function useReadyMadeMarkets(): readonly OwnedReadyMadeMarket[] {
  const t = useMessages();
  const boxName = useExpansionName();
  const { cards } = useOwnedContent();
  return useMemo(() => {
    const owned = READY_MADE_MARKETS.flatMap((market) => {
      const piles = readyMadePiles(market, cards);
      return piles ? [{ market, piles }] : [];
    });
    const severalBoxes = new Set(owned.map(({ market }) => market.expansionId)).size > 1;
    return owned.map(({ market, piles }) => {
      const name = t.presets.readyMade[market.name];
      const box = boxName(market.expansionId);
      return {
        market,
        piles,
        label: severalBoxes ? format(t.presets.ofBox, { box, name }) : name,
      };
    });
  }, [cards, boxName, t]);
}
