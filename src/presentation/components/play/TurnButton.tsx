import type { Battle } from '@domain/battle/Battle';
import { currentCard, nemesisStep } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { DrawTurnButton } from './DrawTurnButton';

interface TurnButtonProps {
  battle: Battle;
  onDrawTurn: () => void;
  onNextCard: () => void;
}

/**
 * The only button that moves the game on. During the nemesis turn it goes through the cards, so the
 * next turn cannot be drawn before they are all resolved.
 */
export function TurnButton({ battle, onDrawTurn, onNextCard }: TurnButtonProps) {
  const t = useMessages();
  const { nemesisCards, turnOrder } = battle;
  const step = nemesisCards && nemesisStep(nemesisCards);
  if (!step) return <DrawTurnButton cardsLeft={turnOrder.deck.length} onDraw={onDrawTurn} />;

  const triggered = nemesisCards.inPlay[currentCard(nemesisCards) ?? -1]?.tokens === 0;
  const label = step.next === 'reveal' ? t.play.revealCard : t.play.nextCard;
  return (
    <button
      type="button"
      onClick={onNextCard}
      className={`min-h-12 min-w-0 flex-1 rounded-xl px-1 text-[15px] leading-tight font-bold wide:flex-none wide:px-5 ${triggered ? 'bg-amber-400 text-amber-950' : 'bg-rose-700 text-white'}`}
    >
      {triggered ? t.play.powerDone : label}{' '}
      <span className="block text-xs font-medium">
        {triggered
          ? t.play.powerDoneHint
          : format(t.play.cardPosition, { n: step.position, total: step.total })}
      </span>
    </button>
  );
}
