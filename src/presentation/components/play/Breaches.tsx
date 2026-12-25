import type { Breach } from '@domain/battle/Battle';
import { useMessages } from '@presentation/i18n/useMessages';

const NUMERALS = ['I', 'II', 'III', 'IV'];

/** The gold quarter of a closed breach, for each focus position. */
const GOLD_QUARTER = [
  'border-t-amber-300',
  'border-r-amber-300',
  'border-b-amber-300',
  'border-l-amber-300',
];

/** An open breach is a gold ring; a closed one is grey, with a gold quarter showing its position. */
const ringColor = ({ opened, quarterTurns }: Breach) =>
  opened
    ? 'border-amber-300'
    : `border-slate-300 ${GOLD_QUARTER[quarterTurns % GOLD_QUARTER.length] ?? ''}`;

interface BreachesProps {
  breaches: readonly Breach[];
  /** Small rings only, for a mage who is not playing. */
  compact?: boolean;
}

/** A mage's breaches. A computer stacks them, to leave room for spells beside each one. */
export function Breaches({ breaches, compact = false }: BreachesProps) {
  const t = useMessages();
  return (
    <ul
      aria-label={t.play.breaches}
      className={
        compact
          ? 'flex shrink-0 gap-1.25'
          : 'flex min-[1100px]:wide:flex-col min-[1100px]:wide:gap-2'
      }
    >
      {breaches.map((breach, index) => {
        const status = breach.opened ? t.play.breachOpen : t.play.breachClosed;
        const color = ringColor(breach);
        if (compact) {
          return (
            <li key={index} className={`size-5.5 rounded-full border-3 ${color}`}>
              <span className="sr-only">
                {NUMERALS[index]}: {status}
              </span>
            </li>
          );
        }
        return (
          <li
            key={index}
            className="flex flex-1 flex-col items-center gap-1.5 text-xs min-[1100px]:wide:flex-row min-[1100px]:wide:gap-3 min-[1100px]:wide:text-sm"
          >
            <span
              className={`flex size-11.5 items-center justify-center rounded-full border-4 text-sm font-extrabold text-slate-50 min-[1100px]:wide:size-10.5 ${color}`}
            >
              {NUMERALS[index]}
            </span>{' '}
            <span className={breach.opened ? 'text-amber-300' : 'text-slate-400'}>{status}</span>
          </li>
        );
      })}
    </ul>
  );
}
