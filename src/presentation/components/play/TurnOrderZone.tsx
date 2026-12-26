import { currentTurnIndex, type DeckCard, type TurnOrder } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { describeTurnCard } from './describeTurnCard';
import { TurnCard } from './TurnCard';

interface FannedCard {
  /** Null for a card face down. */
  card: DeckCard | null;
  current?: boolean;
}

/** A pile seen from above, its top card last: each card covers almost half of the one before. */
function Fan({ cards }: { cards: readonly FannedCard[] }) {
  if (cards.length === 0) {
    return (
      <span className="h-10 w-8 rounded-lg border border-dashed border-slate-600 wide:h-11 wide:w-8.5" />
    );
  }
  return (
    <span className="flex">
      {cards.map(({ card, current }, index) => (
        <TurnCard
          key={index}
          card={card}
          current={current ?? false}
          covered={index < cards.length - 1}
          className={index > 0 ? '-ml-3.5 shadow-[-2px_0_0_var(--color-slate-900)]' : ''}
        />
      ))}
    </span>
  );
}

interface TurnOrderZoneProps {
  turnOrder: TurnOrder;
  onOpen: () => void;
}

/**
 * The draw pile, then the discard pile. The cards seen in the draw pile stay face up. Opens what
 * the players can do with them.
 */
export function TurnOrderZone({ turnOrder, onOpen }: TurnOrderZoneProps) {
  const t = useMessages();
  const { deck, drawn } = turnOrder;
  const current = currentTurnIndex(turnOrder);

  const nameOf = (card: DeckCard) => describeTurnCard(card, t).name;
  const content = (pile: string, names: readonly string[]) =>
    format(t.play.pileContent, { pile, cards: names.join(', ') || t.play.emptyPile });

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="flex min-h-12 shrink-0 items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-2 py-0.75 hover:bg-slate-800"
    >
      <span className="sr-only">
        {t.play.turnOrder}.{' '}
        {content(
          t.play.drawPile,
          deck.map((card) => (card.seen ? nameOf(card) : t.play.hiddenCard)),
        )}
        . {content(t.play.discardPile, drawn.map(nameOf))}
      </span>
      <Fan cards={deck.map((card) => ({ card: card.seen ? card : null })).reverse()} />
      <Fan cards={drawn.map((card, index) => ({ card, current: index === current }))} />
    </button>
  );
}
