import type { MageState } from '@domain/battle/Battle';
import type { BreachAction } from '@domain/battle/Breach';
import { useMessages } from '@presentation/i18n/useMessages';
import { BreachLabel, DestroyBreachButton, PaidBreachActions } from './BreachActions';
import { BreachRing } from './BreachRing';
import type { BreachActions, SeatedMage } from './tableProps';
import { useSelectedBreach } from './useSelectedBreach';

interface BreachesProps extends BreachActions {
  seated: SeatedMage;
}

/*
 * A breach that the mage does not have is not shown: the others keep their number. Nothing can be
 * done with a destroyed one, so its button only stays to keep the place of the keyboard.
 */

/** Small rings only, for a mage who is reduced to one line. Taps go through, to open the mage. */
export function CompactBreaches({ breaches }: Pick<MageState, 'breaches'>) {
  const t = useMessages();
  return (
    <ul aria-label={t.play.breaches} className="pointer-events-none flex shrink-0 gap-1.25">
      {breaches.map(
        (breach, index) =>
          breach && (
            <li key={index}>
              <BreachRing breach={breach} index={index} compact />
            </li>
          ),
      )}
    </ul>
  );
}

/**
 * The breaches of a mage in one row, on a phone or a tablet. A tap on one gives the whole row to its
 * actions, and another tap on it gives the row back.
 */
export function BreachRow({ seated: { seat, state }, onChangeBreach }: BreachesProps) {
  const t = useMessages();
  const { list, selected, toggle, act } = useSelectedBreach(seat, onChangeBreach);
  return (
    <ul ref={list} aria-label={t.play.breaches} className="relative flex min-h-19 wide:max-w-90!">
      {state.breaches.map((breach, index) => {
        if (!breach) return null;
        const open = selected === index;
        if (selected !== null && !open) return null;
        const props = {
          breach,
          index,
          onAction: (action: BreachAction) => act(index, action),
        };
        return (
          <li
            key={index}
            className={`flex min-w-0 flex-1 ${open ? 'flex-wrap items-center gap-1.5' : ''}`}
          >
            <button
              type="button"
              data-breach={index}
              aria-disabled={breach.destroyed}
              aria-expanded={breach.destroyed ? undefined : open}
              onClick={() => {
                if (!breach.destroyed) toggle(index);
              }}
              className={`flex flex-col items-center rounded-[10px] text-xs aria-disabled:cursor-default ${open ? 'min-h-13 w-13 shrink-0 justify-center' : 'flex-1 gap-1.5 py-1 not-aria-disabled:hover:bg-slate-800/70'}`}
            >
              <BreachRing breach={breach} index={index} />
              {!open && <BreachLabel breach={breach} />}
            </button>
            {open && (
              <>
                {breach.opened ? (
                  <span className="flex-1 text-sm">
                    <BreachLabel breach={breach} />
                  </span>
                ) : (
                  <PaidBreachActions {...props} />
                )}
                <DestroyBreachButton {...props} />
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The breaches of a mage on a computer, stacked. Focusing and opening are always shown. So is the
 * rest when there is room; otherwise a click on the breach shows it.
 */
export function BreachList({
  seated: { seat, state },
  onChangeBreach,
  complete,
}: BreachesProps & { complete: boolean }) {
  const ring = 'mr-1 flex size-11 shrink-0 items-center justify-center rounded-full';
  const t = useMessages();
  const { list, selected, toggle, act } = useSelectedBreach(seat, onChangeBreach);
  return (
    <ul
      ref={list}
      aria-label={t.play.breaches}
      className="relative flex max-w-90! flex-col gap-2 text-sm"
    >
      {state.breaches.map((breach, index) => {
        if (!breach) return null;
        const open = selected === index;
        const closed = !breach.opened && !breach.destroyed;
        const props = {
          breach,
          index,
          onAction: (action: BreachAction) => act(index, action),
        };
        return (
          <li key={index} className="flex items-center gap-1.5">
            {complete ? (
              // Takes the focus when the button used disappears.
              <span data-breach={index} tabIndex={-1} className={ring}>
                <BreachRing breach={breach} index={index} />
              </span>
            ) : (
              <button
                type="button"
                data-breach={index}
                aria-disabled={breach.destroyed}
                aria-expanded={breach.destroyed ? undefined : open}
                onClick={() => {
                  if (!breach.destroyed) toggle(index);
                }}
                className={`${ring} not-aria-disabled:hover:bg-slate-800 aria-disabled:cursor-default`}
              >
                <BreachRing breach={breach} index={index} />
              </button>
            )}
            {closed && !open ? (
              <PaidBreachActions {...props} />
            ) : (
              <span className="flex-1">
                <BreachLabel breach={breach} />
              </span>
            )}
            {!breach.destroyed && (complete || open) && <DestroyBreachButton {...props} />}
          </li>
        );
      })}
    </ul>
  );
}
