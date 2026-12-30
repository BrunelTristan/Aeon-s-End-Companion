import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { useMessages } from '@presentation/i18n/useMessages';
import { EFFECT_BUTTON } from './effectButtonStyle';

interface RevealDecksButtonProps {
  card: PlayerCard;
  onReveal: () => void;
}

/** Under the text of a card that makes every player reveal their top card; nothing for the others. */
export function RevealDecksButton({ card, onReveal }: RevealDecksButtonProps) {
  const t = useMessages();
  return card.revealsEveryDeck ? (
    <button type="button" aria-haspopup="dialog" onClick={onReveal} className={EFFECT_BUTTON}>
      {t.play.revealTopCards}
    </button>
  ) : null;
}
