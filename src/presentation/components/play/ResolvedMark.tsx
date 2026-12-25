import { useMessages } from '@presentation/i18n/useMessages';
import { CheckIcon } from '../icons';

/** The check mark of a card already resolved this turn, with its meaning for a screen reader. */
export function ResolvedMark() {
  const t = useMessages();
  return (
    <span className="shrink-0 text-green-300">
      <CheckIcon width="16" height="16" strokeWidth="3.5" />
      <span className="sr-only">{t.play.resolved}</span>
    </span>
  );
}
