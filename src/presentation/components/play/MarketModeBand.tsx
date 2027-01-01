import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useMessages } from '@presentation/i18n/useMessages';

interface MarketModeBandProps {
  title: ReactNode;
  /** The colours of whoever takes the cards. */
  look: keyof typeof LOOKS;
  /** Changes each time the band is opened, or opened for someone else: it takes the focus. */
  session: unknown;
  /** Changes with each card taken. */
  lastAction: unknown;
  onClose: () => void;
  /** The market, given what goes around the text above the piles. */
  children: (line: { before: ReactNode; after: ReactNode }) => ReactNode;
}

const LOOKS = {
  mages: {
    band: 'border-violet-400 ring-violet-400',
    done: 'border-violet-600 text-violet-300',
  },
  nemesis: { band: 'border-rose-400 ring-rose-400', done: 'border-rose-700 text-rose-200' },
} as const;

/**
 * The market band while a tap on a pile takes a card, on a wide screen. Nothing covers the mages nor
 * the nemesis, so that the players see what the card changes.
 */
export function MarketModeBand({
  title,
  look,
  session,
  lastAction,
  onClose,
  children,
}: MarketModeBandProps) {
  const t = useMessages();
  const titleId = useId();
  const band = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    opener.current = document.activeElement;
    band.current?.focus({ preventScroll: true });
  }, [session]);

  // The market may be far below the button that opened it. A card that adds a line to the hand, or a
  // long text, also pushes the text of the card out of the screen.
  useEffect(() => {
    band.current?.scrollIntoView?.({ block: 'nearest' });
  }, [session, lastAction]);

  const close = () => {
    onClose();
    if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
  };

  return (
    <section
      ref={band}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={`shrink-0 rounded-xl border bg-slate-900 p-2 ring-1 outline-none ${LOOKS[look].band}`}
    >
      {children({
        before: (
          <h2 id={titleId} className="flex items-center gap-2 pl-1 font-bold text-slate-50">
            {title}
          </h2>
        ),
        after: (
          <button
            type="button"
            onClick={close}
            className={`ml-auto min-h-11 rounded-[10px] border px-4 font-semibold hover:bg-slate-800 ${LOOKS[look].done}`}
          >
            {t.play.done}
          </button>
        ),
      })}
    </section>
  );
}
