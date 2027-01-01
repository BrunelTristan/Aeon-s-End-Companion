import { useState } from 'react';
import type { ExtraPile } from '@domain/battle/ExtraPile';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';
import { Sheet } from '../Sheet';
import { ExtraPileTile } from './ExtraPileTile';
import { FillPileButton } from './FillPileButton';
import { MarketTile } from './MarketTile';
import { PileCounter } from './PileCounter';
import type { CountedPile, MarketActions } from './tableProps';

interface MarketSheetProps extends MarketActions {
  piles: readonly CountedPile[];
  /** Null for a nemesis that adds no pile to the market. */
  extraPile: ExtraPile | null;
  onOpenExtraPile: () => void;
  onOpenFilling: () => void;
  onClose: () => void;
}

/** The market on a phone: the nine piles, then the text of the card whose name was tapped. */
export function MarketSheet({
  piles,
  extraPile,
  onOpenExtraPile,
  onOpenFilling,
  onChangeMarketPile,
  onClose,
}: MarketSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const card = openIndex === null ? undefined : piles[openIndex]?.card;
  return (
    <Sheet title={t.prepare.market} onClose={onClose} tall>
      {/* The padding leaves room for the outline of an open card on the first line. */}
      <ul aria-label={t.prepare.market} className="grid grid-cols-3 gap-2 pt-0.5">
        {piles.map((pile, index) => (
          <MarketTile
            key={pile.card.id}
            pile={pile}
            open={index === openIndex}
            onToggle={() => setOpenIndex(index === openIndex ? null : index)}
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
      {/* Keeps room for a usual text, so that the piles seldom move under the finger. */}
      <div aria-live="polite" className="mt-2 min-h-32">
        {card ? (
          <div
            className={`rounded-xl border px-3 py-1.5 *:leading-normal ${CARD_STYLES[card.type].panel}`}
          >
            {/* The outline of its pile already shows which card it is. */}
            <h3 className="sr-only">{localize(card.name)}</h3>
            <CardText text={localize(card.text)} />
          </div>
        ) : (
          <p className="text-sm text-slate-400">{t.play.readMarketCard}</p>
        )}
      </div>
    </Sheet>
  );
}
