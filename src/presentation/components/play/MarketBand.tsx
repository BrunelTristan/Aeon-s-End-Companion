import { useRef } from 'react';
import type { ExtraPile } from '@domain/battle/ExtraPile';
import { useMessages } from '@presentation/i18n/useMessages';
import { ExtraPileTile } from './ExtraPileTile';
import { marketColumns } from './extraPileLooks';
import { FillPileButton } from './FillPileButton';
import { MarketTile } from './MarketTile';
import { PileCounter } from './PileCounter';
import type { CountedPile, MarketActions } from './tableProps';
import { useDismiss } from '../useDismiss';

interface MarketBandProps extends MarketActions {
  piles: readonly CountedPile[];
  /** Null for a nemesis that adds no pile to the market. */
  extraPile: ExtraPile | null;
  onOpenExtraPile: () => void;
  onOpenFilling: () => void;
  /** Place of the pile whose card is shown in full. */
  openIndex: number | null;
  onOpen: (index: number | null) => void;
}

/** The nine piles with their counters: one line on a computer, 3 × 3 on a tablet. */
export function MarketBand({
  piles,
  extraPile,
  onOpenExtraPile,
  onOpenFilling,
  openIndex,
  onOpen,
  onChangeMarketPile,
}: MarketBandProps) {
  const t = useMessages();
  const band = useRef<HTMLUListElement>(null);
  useDismiss(band, openIndex !== null, () => onOpen(null));
  return (
    <ul
      ref={band}
      aria-label={t.prepare.market}
      className={`grid shrink-0 gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2 ${marketColumns(extraPile !== null)}`}
    >
      {piles.map((pile, index) => (
        <MarketTile
          key={pile.card.id}
          pile={pile}
          bandIndex={index}
          open={index === openIndex}
          onToggle={() => onOpen(index === openIndex ? null : index)}
        >
          <PileCounter pile={pile} onChange={(change) => onChangeMarketPile(index, change)} />
        </MarketTile>
      ))}
      {extraPile && (
        <ExtraPileTile pile={extraPile} onOpen={onOpenExtraPile}>
          <FillPileButton pile={extraPile} onFill={onOpenFilling} />
        </ExtraPileTile>
      )}
    </ul>
  );
}
