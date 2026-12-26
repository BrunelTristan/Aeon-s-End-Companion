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
