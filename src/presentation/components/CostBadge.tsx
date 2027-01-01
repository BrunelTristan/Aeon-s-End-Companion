import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { CARD_STYLES } from './cardStyles';

interface CostBadgeProps {
  card: Pick<PlayerCard, 'type' | 'cost'>;
  /** Its size and the size of its text. */
  className: string;
}

/**
 * The cost of a card, in a circle of the colour of its type. The aether rune is only for aether
 * that is gained or spent, so that a cost is never mistaken for it.
 */
export function CostBadge({ card: { type, cost }, className }: CostBadgeProps) {
  const t = useMessages();
  return (
    <span
      role="img"
      aria-label={format(t.cost.aether, { cost })}
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${CARD_STYLES[type].badge} ${className}`}
    >
      {cost}
    </span>
  );
}
