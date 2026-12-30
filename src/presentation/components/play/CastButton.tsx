import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';

interface CastButtonProps {
  card: PlayerCard;
  /** What its breaches add to the damage of the spell. */
  damage: number;
  onCast: () => void;
}

/** Casts a prepped spell, which discards it. Says what the opened breaches add to its damage. */
export function CastButton({ card, damage, onCast }: CastButtonProps) {
  const t = useMessages();
  const { one, many } = t.play.castDamage;
  return (
    <button
      type="button"
      onClick={onCast}
      className="min-h-13 min-w-19 shrink-0 rounded-[10px] border border-violet-400 bg-violet-700 px-1.5 text-[13px] leading-tight font-bold text-white hover:bg-violet-600 min-[1100px]:wide:min-h-11"
    >
      {t.play.castSpell} <span className="sr-only">{useLocalize()(card.name)}</span>{' '}
      {damage > 0 && (
        <span className="block text-xs whitespace-nowrap">
          {format(damage === 1 ? one : many, { n: damage })}
        </span>
      )}
    </button>
  );
}
