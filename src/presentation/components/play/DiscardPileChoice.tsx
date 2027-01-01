import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { PLACE_LOOKS } from '../placeLooks';
import { PlayerNumber } from './PlayerNumber';
import type { SeatedMage } from './tableProps';

interface DiscardPileChoiceProps {
  mages: readonly SeatedMage[];
  onChoose: (seat: number) => void;
}

/** In the window the question may appear past the bottom of what is visible. */
const reveal = (group: HTMLElement | null) => group?.scrollIntoView?.({ block: 'nearest' });

/** Asks which mage takes a destroyed card in their discard pile, as some nemeses require. */
export function DiscardPileChoice({ mages, onChoose }: DiscardPileChoiceProps) {
  const t = useMessages();
  const localize = useLocalize();
  return (
    <div ref={reveal} role="group" aria-label={t.play.whoseDiscardPile} className="scroll-my-3">
      <p aria-hidden="true" className="mb-1.5 text-sm font-semibold text-teal-200">
        {t.play.whoseDiscardPile}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {mages.map(({ seat, mage }) => (
          <button
            key={seat}
            type="button"
            onClick={() => onChoose(seat)}
            className={`flex min-h-11 items-center gap-2 rounded-[10px] border px-2 py-1 text-left text-sm leading-tight font-bold hover:bg-teal-900 ${PLACE_LOOKS.corruptions}`}
          >
            <PlayerNumber seat={seat} className="size-5.5 rounded-md text-sm" />{' '}
            <span className="min-w-0 wrap-break-word text-slate-50">{localize(mage.name)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
