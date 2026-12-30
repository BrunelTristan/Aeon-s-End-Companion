import { useEffect, useId, useRef } from 'react';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { GainMarket, type GainMarketProps } from './GainMarket';
import { PlayerNumber } from './PlayerNumber';

interface GainBandProps extends GainMarketProps {
  /** Who gains the cards. */
  seat: number;
  onClose: () => void;
}

/**
 * The market band while a mage gains cards, on a wide screen. Nothing covers the mages, so that
 * the players see the cards arrive in the hand.
 */
export function GainBand({ seat, gained, onClose, ...market }: GainBandProps) {
  const t = useMessages();
  const titleId = useId();
  const band = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    opener.current = document.activeElement;
    band.current?.focus({ preventScroll: true });
  }, [seat]);

  // The market may be far below the button of the mage. A card that adds a line to the hand, or a
  // long text, also pushes the text of the card out of the screen.
  useEffect(() => {
    band.current?.scrollIntoView?.({ block: 'nearest' });
  }, [seat, gained]);

  const close = () => {
    onClose();
    if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
  };

  return (
    <section
      ref={band}
      aria-labelledby={titleId}
      tabIndex={-1}
      className="shrink-0 rounded-xl border border-violet-400 bg-slate-900 p-2 ring-1 ring-violet-400 outline-none"
    >
      <GainMarket
        {...market}
        gained={gained}
        before={
          <h2 id={titleId} className="flex items-center gap-2 pl-1 font-bold text-slate-50">
            <PlayerNumber seat={seat} className="size-7 rounded-md text-[17px]" />
            {format(t.play.gaining, { n: seat + 1 })}
          </h2>
        }
        after={
          <button
            type="button"
            onClick={close}
            className="ml-auto min-h-11 rounded-[10px] border border-violet-600 px-4 font-semibold text-violet-300 hover:bg-slate-800"
          >
            {t.play.gainDone}
          </button>
        }
      />
    </section>
  );
}
