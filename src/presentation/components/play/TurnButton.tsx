import { battleStep, type Battle } from '@domain/battle/Battle';
import { awaitsFirstCards } from '@domain/battle/ExtraPile';
import { currentCard } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { DrawTurnButton } from './DrawTurnButton';

interface TurnButtonProps {
  battle: Battle;
  onDrawTurn: () => void;
  onNextCard: () => void;
}

/**
 * The only button that moves the game on. During the nemesis turn it goes through the cards and
 * the side cards, so the next turn cannot be drawn before they are all resolved.
 */
export function TurnButton({ battle, onDrawTurn, onNextCard }: TurnButtonProps) {
  const t = useMessages();
  const { nemesisCards, sideDeck, turnOrder } = battle;
  const step = battleStep(battle);
  if (!step || !nemesisCards)
    return (
      <DrawTurnButton
        cardsLeft={turnOrder.deck.length}
        disabled={awaitsFirstCards(battle.extraPile)}
        onDraw={onDrawTurn}
      />
    );

  const look =
    'min-h-12 min-w-0 flex-1 rounded-xl px-1 text-[15px] leading-tight font-bold wide:flex-none wide:px-5';
  if (step.next === 'side-card' || step.next === 'last-side-card') {
    if (!sideDeck) return null;
    const words = t.sideDeck[sideDeck.rule.type];
    return (
      <button type="button" onClick={onNextCard} className={`${look} bg-orange-700 text-white`}>
        {step.next === 'side-card' ? words.next : words.card}{' '}
        <span className="block text-xs font-medium">
          {step.next === 'side-card'
            ? format(words.position, { n: step.position, total: step.total })
            : t.play.lastSideCardHint}
        </span>
      </button>
    );
  }

  const triggered = nemesisCards.inPlay[currentCard(nemesisCards) ?? -1]?.tokens === 0;
  const label = step.next === 'reveal' ? t.play.revealCard : t.play.nextCard;
  return (
    <button
      type="button"
      onClick={onNextCard}
      className={`${look} ${triggered ? 'bg-amber-400 text-amber-950' : 'bg-rose-700 text-white'}`}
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
