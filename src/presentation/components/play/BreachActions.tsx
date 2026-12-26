import {
  breachCosts,
  canTurnBack,
  isInLastPosition,
  type Breach,
  type BreachAction,
} from '@domain/battle/Breach';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { AetherIcon, DestroyIcon, UndoIcon } from '../icons';
import { breachNumeral } from './breachNumeral';

interface BreachActionsProps {
  breach: Breach;
  index: number;
  onAction: (action: BreachAction) => void;
}

export function AetherCost({ cost }: { cost: number }) {
  const t = useMessages();
  return (
    <span className="whitespace-nowrap">
      {cost} <AetherIcon label={t.card.aether} />
    </span>
  );
}

/** What a breach shows while it holds no spell: open, destroyed, or what it costs to open. */
export function BreachLabel({ breach, index }: Omit<BreachActionsProps, 'onAction'>) {
  const t = useMessages();
  const costs = breachCosts(breach, index);
  if (costs) {
    return (
      <span className="text-slate-300">
        <span className="sr-only">{t.play.openBreach} </span>
        <AetherCost cost={costs.open} />
      </span>
    );
  }
  const [text, color] = breach.destroyed
    ? [t.play.breachDestroyed, 'text-slate-400']
    : breach.opened
      ? [t.play.breachOpen, 'text-amber-300']
      : [t.play.breachClosed, 'text-slate-400'];
  return (
    <span aria-hidden="true" className={color}>
      {text}
    </span>
  );
}

/** What a closed breach is paid for: focusing it, unless that costs as much as opening it. */
export function PaidBreachActions({ breach, index, onAction }: BreachActionsProps) {
  const t = useMessages();
  const costs = breachCosts(breach, index);
  const named = (
    <span className="sr-only">{format(t.play.thisBreach, { breach: breachNumeral(index) })}</span>
  );
  const button =
    'min-h-13 min-w-15 flex-1 rounded-[10px] border px-0.5 text-[13px] leading-tight font-bold min-[1100px]:wide:min-h-11';
  return (
    <>
      {!isInLastPosition(breach) && (
        <button
          type="button"
          onClick={() => onAction('focus')}
          className={`${button} border-amber-700 bg-amber-950 text-amber-200 hover:bg-amber-900`}
        >
          {t.play.focusBreach} {named}{' '}
          <span className="block">{costs && <AetherCost cost={costs.focus} />}</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => onAction('open')}
        className={`${button} border-amber-300 bg-amber-300 text-amber-950 hover:bg-amber-200`}
      >
        {t.play.openBreach} {named}{' '}
        <span className="block">{costs && <AetherCost cost={costs.open} />}</span>
      </button>
    </>
  );
}

interface RareBreachActionsProps extends BreachActionsProps {
  /** Keeps the room of a missing button, to align the breaches above each other. */
  aligned?: boolean;
}

/** Correcting a mistake, and destroying the breach. */
export function RareBreachActions({
  breach,
  index,
  onAction,
  aligned = false,
}: RareBreachActionsProps) {
  const t = useMessages();
  const numeral = { breach: breachNumeral(index) };
  const button =
    'flex min-h-13 w-11 shrink-0 items-center justify-center rounded-[10px] border min-[1100px]:wide:min-h-11';
  const undo = breach.destroyed
    ? ({ action: 'restore', label: t.play.restoreBreach } as const)
    : canTurnBack(breach)
      ? ({ action: 'turnBack', label: t.play.turnBreachBack } as const)
      : null;
  const missing = aligned && <span className="w-11 shrink-0" />;
  return (
    <>
      {undo ? (
        <button
          type="button"
          aria-label={format(undo.label, numeral)}
          onClick={() => onAction(undo.action)}
          className={`${button} border-slate-600 text-slate-200 hover:bg-slate-800`}
        >
          <UndoIcon />
        </button>
      ) : (
        missing
      )}
      {breach.destroyed ? (
        missing
      ) : (
        <button
          type="button"
          aria-label={format(t.play.destroyBreach, numeral)}
          onClick={() => onAction('destroy')}
          className={`${button} border-rose-800 text-rose-300 hover:bg-rose-950`}
        >
          <DestroyIcon />
        </button>
      )}
    </>
  );
}
