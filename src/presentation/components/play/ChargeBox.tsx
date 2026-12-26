import { useRef, type MouseEvent } from 'react';
import { isPowerReady } from '@domain/battle/Battle';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { ChargeIcon } from '../icons';
import { Charges } from './Charges';
import { HALF, HALF_LAYOUT } from './counterStyles';
import type { PowerActions, SeatedMage } from './tableProps';

interface ChargeBoxProps extends PowerActions {
  seated: SeatedMage;
  /** Size of the box. */
  className: string;
}

/** How long the activate button ignores taps, in ms, after a tap on "+" made it appear. */
const ACTIVATE_DELAY = 500;

/**
 * The charges of a mage, in a box like the one of their life. Once the power is ready the charges
 * light up, and "+" becomes the button that activates it.
 */
export function ChargeBox({
  seated: { seat, mage, state },
  onChangeCharges,
  onActivatePower,
  className,
}: ChargeBoxProps) {
  const t = useMessages();
  const localize = useLocalize();
  const addedAt = useRef(-Infinity);
  if (state.maxCharges === 0) return null;
  const name = localize(mage.name);
  const ready = isPowerReady(state);

  // The same button for both: adding charges with quick taps must not activate the power.
  const addOrActivate = ({ timeStamp }: MouseEvent) => {
    if (!ready) {
      addedAt.current = timeStamp;
      onChangeCharges(seat, 1);
    } else if (timeStamp - addedAt.current >= ACTIVATE_DELAY) {
      onActivatePower(seat);
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-violet-700 ${ready ? 'bg-violet-400' : 'bg-violet-950'} ${className}`}
    >
      <button
        type="button"
        aria-label={format(t.play.removeCharge, { name })}
        aria-disabled={state.charges === 0}
        onClick={() => onChangeCharges(seat, -1)}
        className={
          ready
            ? `${HALF_LAYOUT} right-11 left-0 text-violet-950 wide:right-14`
            : `${HALF} left-0 justify-start bg-linear-to-r`
        }
      >
        −
      </button>
      <button
        type="button"
        aria-label={
          ready
            ? format(t.play.activatePower, { power: localize(mage.abilityName) })
            : format(t.play.addCharge, { name })
        }
        onClick={addOrActivate}
        className={
          ready
            ? 'absolute inset-y-0 right-0 flex w-11 items-center justify-center bg-violet-950 text-violet-300 -outline-offset-2 hover:bg-violet-900 wide:w-14'
            : `${HALF} right-0 justify-end bg-linear-to-l`
        }
      >
        {ready ? <ChargeIcon className="h-6.5 w-4.5" /> : '+'}
      </button>
      <span aria-live="polite" className="pointer-events-none relative">
        <Charges state={state} />
      </span>
    </div>
  );
}
