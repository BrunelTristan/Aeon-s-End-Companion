import { isFocusedThisTurn, type Breach } from '@domain/battle/Breach';
import { format } from '@presentation/i18n/format';
import type { Messages } from '@presentation/i18n/en';
import { useMessages } from '@presentation/i18n/useMessages';
import { breachNumeral } from './breachNumeral';

/**
 * Where the gold quarter is, for each position: right at the start, then down, left, and up when one
 * more focus opens the breach. Full class names, for Tailwind.
 */
const ROTATIONS = ['rotate-90', 'rotate-180', 'rotate-270', 'rotate-360'];

function breachStatus(breach: Breach, t: Messages): string {
  if (breach.destroyed) return t.play.breachDestroyed;
  if (breach.opened) return t.play.breachOpen;
  return isFocusedThisTurn(breach) ? t.play.breachFocused : t.play.breachClosed;
}

interface BreachRingProps {
  breach: Breach;
  index: number;
  /** The names of the spells it holds. */
  spells?: readonly string[];
  /** The spell picked in the hand can go there. */
  target?: boolean;
  /** Small and without its number, for a mage who is reduced to one line. */
  compact?: boolean;
}

/**
 * An open breach is a gold ring; a closed one is grey, with a gold quarter showing its position. A
 * closed breach focused this turn glows: a spell can be prepped to it. With a spell, an open breach
 * is full gold, and a closed one has a gold centre.
 */
export function BreachRing({
  breach,
  index,
  spells = [],
  target = false,
  compact = false,
}: BreachRingProps) {
  const t = useMessages();
  const holds = spells.length > 0;
  const status = breachStatus(breach, t);
  const glow = compact
    ? 'bg-amber-300/45 shadow-[0_0_7px_2px] shadow-amber-300/60'
    : 'bg-amber-300/30 shadow-[0_0_12px_2px] shadow-amber-300/50';
  const width = compact ? 'border-3' : 'border-4';
  const color = breach.opened ? 'border-amber-300' : 'border-slate-300 border-t-amber-300';
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${compact ? 'size-5.5' : 'size-11.5 min-[1100px]:wide:size-10.5'} ${breach.destroyed ? 'text-slate-400' : holds ? 'text-amber-950' : 'text-slate-50'} ${target ? 'ring-3 ring-violet-400 ring-offset-2 ring-offset-slate-900' : ''} ${isFocusedThisTurn(breach) ? glow : ''}`}
    >
      {holds && (
        <span
          className={`absolute rounded-full bg-amber-300 ${breach.opened ? 'inset-0' : compact ? 'inset-1.25' : 'inset-2'}`}
        />
      )}
      <span
        className={`absolute inset-0 rounded-full ${
          breach.destroyed
            ? 'border-2 border-dashed border-slate-500'
            : `${width} ${color} transition-transform duration-300 motion-reduce:transition-none ${ROTATIONS[breach.quarterTurns] ?? ''}`
        }`}
      />
      {!compact && (
        <span aria-hidden="true" className="relative">
          {breachNumeral(index)}
        </span>
      )}
      <span className="sr-only">
        {format(t.play.breachStatus, {
          breach: breachNumeral(index),
          status: holds
            ? format(t.play.breachHolds, { status, spells: spells.join(', ') })
            : status,
        })}
      </span>
    </span>
  );
}
