import { fillsExtraPile, type ExtraPile } from '@domain/battle/ExtraPile';
import { useMessages } from '@presentation/i18n/useMessages';
import { appliesNow } from './appliesNow';
import { EFFECT_BUTTON } from './effectButtonStyle';
import type { SeenCard } from './useCardsInPlay';

interface FillPileEffectProps {
  seen: SeenCard;
  /** Null for a nemesis that adds no pile to the market. */
  pile: ExtraPile | null;
  onFill: () => void;
}

/** Under a nemesis card that puts cards on the extra pile now: opens the market to do it. */
export function FillPileEffect({ seen, pile, onFill }: FillPileEffectProps) {
  const t = useMessages();
  if (!pile || !appliesNow(seen) || !fillsExtraPile(pile, seen.card)) return null;
  return (
    <button type="button" onClick={onFill} className={EFFECT_BUTTON}>
      {t.extraPile[pile.rule.type].fillCards}
    </button>
  );
}
