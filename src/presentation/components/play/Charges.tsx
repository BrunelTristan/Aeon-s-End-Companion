import { isPowerReady, type MageState } from '@domain/battle/Battle';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { ChargeIcon } from '../icons';

interface ChargesProps {
  state: MageState;
  /** Smaller, for a mage who is reduced to one line. */
  compact?: boolean;
}

/** One symbol per charge the power needs, filled once gained. They light up when none is missing. */
export function Charges({ state, compact = false }: ChargesProps) {
  const t = useMessages();
  const { charges, maxCharges } = state;
  if (maxCharges === 0) return null;
  const ready = isPowerReady(state);
  const color = ready ? 'text-violet-950' : 'text-violet-300';
  const pill = compact && ready ? '-ml-0.5 rounded-[5px] bg-violet-400 px-1.5 py-px' : '';
  return (
    <span className={`flex w-max gap-0.5 ${color} ${pill}`}>
      {Array.from({ length: maxCharges }, (_, index) => (
        <ChargeIcon
          key={index}
          filled={index < charges}
          className={compact ? 'h-3.25 w-2.25' : 'h-4 w-2.75'}
        />
      ))}
      <span className="sr-only">{format(t.play.charges, { charges, max: maxCharges })}</span>
    </span>
  );
}
