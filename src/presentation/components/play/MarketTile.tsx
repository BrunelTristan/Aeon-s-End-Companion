import { useRef } from 'react';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { besideCostNameSize } from '../tileNameSize';
import { OpenMarketCard } from './OpenMarketCard';
import { SplitCounter } from './SplitCounter';
import type { CountedPile } from './tableProps';

interface MarketTileProps {
  pile: CountedPile;
  /** The card is shown in full. */
  open: boolean;
  onToggle: () => void;
  onChange: (change: number) => void;
  /** Place of the pile in the market band, where the card opens above its tile. */
  bandIndex?: number;
}

/** A market pile: a tap on the name opens or closes the card, the counter below takes or gives back cards. */
export function MarketTile({ pile, open, onToggle, onChange, bandIndex }: MarketTileProps) {
  const t = useMessages();
  const { card, count, max } = pile;
  const name = useLocalize()(card.name);
  const style = CARD_STYLES[card.type];
  const nameButton = useRef<HTMLButtonElement>(null);

  const close = () => {
    onToggle();
    nameButton.current?.focus();
  };

  return (
    <li className={`relative flex flex-col rounded-xl border ${open ? style.current : style.tile}`}>
      <button
        ref={nameButton}
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`flex min-h-11 flex-1 flex-col rounded-t-xl p-1.5 text-left wide:p-2 ${count === 0 ? 'opacity-60' : ''}`}
      >
        {/* A long word that does not fit beside the cost goes below it. */}
        <span
          className={`w-full leading-tight font-semibold text-slate-50 ${besideCostNameSize(name)}`}
        >
          <span
            role="img"
            aria-label={format(t.cost.aether, { cost: card.cost })}
            className={`float-right ml-0.5 flex size-5.5 items-center justify-center rounded-full text-xs font-extrabold ${style.badge}`}
          >
            {card.cost}
          </span>{' '}
          {name}
        </span>
      </button>
      {open && bandIndex !== undefined && (
        <OpenMarketCard card={card} index={bandIndex} onClose={close} />
      )}
      <div
        className={`relative flex h-11 shrink-0 items-center justify-center overflow-hidden rounded-b-[11px] border-t ${style.divider}`}
      >
        <SplitCounter
          name={name}
          counter="pileCards"
          value={count}
          max={max}
          showMax
          onChange={onChange}
          className="text-[22px]"
        />
      </div>
    </li>
  );
}
