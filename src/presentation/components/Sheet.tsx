import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useMessages } from '@presentation/i18n/useMessages';
import { openOverlayEntry } from '@presentation/navigation/overlayHistory';
import { CloseIcon } from './icons';

interface SheetProps {
  title: ReactNode;
  /** At the right of the title. */
  controls?: ReactNode;
  onClose: () => void;
  /** More room on a computer. */
  large?: boolean;
  /** On a phone, grows until only the top line of the play page is left above it. */
  tall?: boolean;
  children: ReactNode;
}

/**
 * A dialog: a bottom sheet reachable with the thumb, or a window on a wide screen. The back gesture, Escape, the close button or the
 * backdrop close it.
 */
export function Sheet({
  title,
  controls,
  onClose,
  large = false,
  tall = false,
  children,
}: SheetProps) {
  const t = useMessages();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => openOverlayEntry(() => close.current()), []);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center wide:items-start wide:px-6 wide:pt-[8dvh]">
      <div aria-hidden="true" className="absolute inset-0 bg-slate-950/75" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex w-full max-w-md flex-col rounded-t-2xl border-t border-slate-700 bg-slate-900 pb-[env(safe-area-inset-bottom)] outline-none wide:max-w-3xl wide:rounded-2xl wide:border ${tall ? 'max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] wide:max-h-[85dvh]' : 'max-h-[85dvh]'} ${large ? 'min-[1100px]:wide:max-w-240' : ''}`}
      >
        <div className="flex items-start justify-between gap-2 py-2 pr-2 pl-4">
          <h2 id={titleId} className="min-w-0 flex-1 pt-2 text-lg font-bold text-slate-50">
            {title}
          </h2>
          {controls}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800"
          >
            <CloseIcon />
          </button>
        </div>
        <div className={`min-h-0 overflow-y-auto px-4 ${tall ? 'pb-2 wide:pb-5' : 'pb-5'}`}>
          {children}
        </div>
      </div>
    </div>
  );
}
