import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { ShieldIcon } from '../icons';

/** The number alone, with its unit for a screen reader. */
export function CounterBadge({
  counter,
  value,
  className,
}: {
  counter: CardCounter;
  /** Null when the card's text has yet to set it. */
  value: number | null;
  className: string;
}) {
  const t = useMessages();
  const unit = { life: t.play.life, shield: t.play.shields, tokens: t.play.tokens }[counter];
  return (
    <strong
      className={`flex shrink-0 items-center justify-center gap-0.5 px-1 leading-none font-extrabold ${className}`}
    >
      {counter === 'shield' && <ShieldIcon width="0.8em" height="0.8em" />}
      <span aria-hidden="true">{value ?? '?'}</span>
      <span className="sr-only">{format(unit, { n: value ?? '?' })}</span>
    </strong>
  );
}

interface CounterStepperProps {
  /** The card's name, for the names of the buttons. */
  name: string;
  counter: CardCounter;
  value: number | null;
  onChange: (change: number) => void;
  /** Look of the number. */
  badge: string;
}

const BUTTON =
  'flex size-11 shrink-0 items-center justify-center rounded-xl text-2xl leading-none font-bold not-aria-disabled:hover:bg-white/10 aria-disabled:cursor-default aria-disabled:opacity-30';

/** − and + around what is counted on a nemesis card: life, shields or power tokens. */
export function CounterStepper({ name, counter, value, onChange, badge }: CounterStepperProps) {
  const t = useMessages();
  const labels = {
    life: { remove: t.play.removeLife, add: t.play.addLife },
    shield: { remove: t.play.removeShield, add: t.play.addShield },
    tokens: { remove: t.play.removeToken, add: t.play.addToken },
  }[counter];
  return (
    <span className="flex shrink-0 items-center">
      <button
        type="button"
        aria-label={format(labels.remove, { name })}
        aria-disabled={!value}
        onClick={() => onChange(-1)}
        className={BUTTON}
      >
        −
      </button>
      <CounterBadge counter={counter} value={value} className={`h-9 min-w-9 text-xl ${badge}`} />
      <button
        type="button"
        aria-label={format(labels.add, { name })}
        onClick={() => onChange(1)}
        className={BUTTON}
      >
        +
      </button>
    </span>
  );
}
