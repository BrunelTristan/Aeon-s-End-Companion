import { useState, type ReactNode } from 'react';
import {
  canDraw,
  canRefillHand,
  HAND_SIZE,
  MAX_LOOKED_AT,
  type DestroyZone,
  type MageCardMove,
} from '@domain/battle/MageCards';
import { staysWithMages, type SidePile } from '@domain/battle/SidePile';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';
import { IconButton } from '../IconButton';
import { DestroyIcon, DiscardIcon, EyeIcon, HandIcon, ShuffleIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { Sheet } from '../Sheet';
import { collapsePile } from './collapsePile';
import { DiscardPileChoice } from './DiscardPileChoice';
import { groupHand } from './groupHand';
import { HiddenCardItem } from './HiddenCardItem';
import { HiddenCardsGap } from './HiddenCardsGap';
import { MageCardItem } from './MageCardItem';
import { PilePlace } from './PilePlace';
import { PileTitle } from './PileTitle';
import { RevealDecksButton } from './RevealDecksButton';
import type { MageCardActions, SeatedMage, SpellActions } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

interface MageCardsSheetProps extends MageCardActions, Pick<SpellActions, 'onRevealDecks'> {
  seated: SeatedMage;
  /** Every mage of the game, this one included. */
  mages: readonly SeatedMage[];
  sidePile: SidePile | null;
  /** The card in hand shown in full at first. */
  firstCardId: string | undefined;
  onClose: () => void;
}

const SECTION = 'mt-2 border-t border-slate-800';
const DESTROY_BUTTON = 'border-rose-800 text-rose-300 enabled:hover:bg-rose-950';
/** The pile that a card leaves. */
const MOVE_FROM: Readonly<Record<MageCardMove, DestroyZone>> = {
  discard: 'hand',
  takeBack: 'discarded',
  discardFromDeck: 'deck',
};
const TEXT_BUTTON =
  'min-h-11 rounded-[10px] border border-violet-600 px-3 text-[13px] font-semibold text-violet-300 enabled:hover:bg-slate-800 disabled:border-slate-700 disabled:text-slate-500';

/** The hand, the deck and the discard pile of a mage. The breaches show the prepped spells. */
export function MageCardsSheet({
  seated: { seat, mage, state },
  mages,
  sidePile,
  firstCardId,
  onMoveMageCard,
  onDestroyMageCard,
  onLookAtDeck,
  onRevealDecks,
  onDrawMageCard,
  onRefillHand,
  onShuffleDeck,
  onClose,
}: MageCardsSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  const wide = useWideScreen();
  const { cards } = state;
  const [openKey, setOpenKey] = useState(firstCardId === undefined ? null : `hand ${firstCardId}`);
  const [showAll, setShowAll] = useState(false);
  /** How many cards of the deck are face up, from the next one. Closing the window hides them. */
  const [lookedAt, setLookedAt] = useState(0);
  /** The card to destroy, while the players choose the discard pile that takes it. */
  const [destroyingId, setDestroyingId] = useState<string | null>(null);

  const opening = (key: string) => ({
    open: openKey === key,
    onToggle: () => setOpenKey(openKey === key ? null : key),
  });
  const effectOf = (card: PlayerCard) => <RevealDecksButton card={card} onReveal={onRevealDecks} />;
  /** The first cards of the deck go to the hand. */
  const draw = (action: (seat: number) => void, stillLookedAt: number) => {
    setLookedAt(Math.max(0, stillLookedAt));
    setDestroyingId(null);
    if (openKey?.startsWith('deck')) setOpenKey(null);
    action(seat);
  };
  /** Nobody knows the place of any card of the deck any more. */
  const shuffleDeck = () => {
    setLookedAt(0);
    setDestroyingId(null);
    if (!openKey?.startsWith('hand')) setOpenKey(null);
    onShuffleDeck(seat);
  };
  /** The places of a pile change: another card would open instead. */
  const leave = (from: DestroyZone) => {
    setDestroyingId(null);
    if (from !== 'hand') setOpenKey(null);
    if (from === 'deck') setLookedAt(Math.max(0, lookedAt - 1));
  };
  const moveButton = (move: MageCardMove, index: number, { name }: PlayerCard, icon: ReactNode) => (
    <IconButton
      tooltip={t.play.moveMageCard[move]}
      label={format(t.play.cardAction, { action: t.play.moveMageCard[move], card: localize(name) })}
      icon={icon}
      className={PLACE_LOOKS.mages}
      onClick={() => {
        leave(MOVE_FROM[move]);
        onMoveMageCard(seat, move, index);
      }}
    />
  );

  const destroy = (from: DestroyZone, index: number, toSeat?: number) => {
    leave(from);
    onDestroyMageCard({ seat, from, index, toSeat });
  };
  const destroyButton = (from: DestroyZone, index: number, { id, name }: PlayerCard) => {
    const stays = staysWithMages(sidePile, id);
    // A mage who plays alone has the only discard pile.
    const asks = stays && mages.length > 1;
    const asking = id === destroyingId;
    return (
      <IconButton
        tooltip={t.play.destroyMageCard}
        label={format(t.play.cardAction, { action: t.play.destroyMageCard, card: localize(name) })}
        icon={<DestroyIcon />}
        pressed={asks ? asking : undefined}
        className={`${DESTROY_BUTTON} ${asking ? 'bg-rose-950 ring-2 ring-rose-400' : ''}`}
        onClick={() => {
          if (asks) setDestroyingId(asking ? null : id);
          else destroy(from, index, stays ? seat : undefined);
        }}
      />
    );
  };
  const question = (from: DestroyZone, index: number, { id }: PlayerCard) =>
    id === destroyingId && (
      <DiscardPileChoice mages={mages} onChoose={(toSeat) => destroy(from, index, toSeat)} />
    );

  const nextCards = cards.deck.slice(0, lookedAt).flatMap((cardId, index) => {
    const card = find(cardId);
    return card ? [{ card, index }] : [];
  });
  // Under the last card of the deck comes the discard pile, turned over.
  const canLookFurther =
    lookedAt < Math.min(MAX_LOOKED_AT, cards.deck.length + cards.discarded.length);
  const deckPlace = (index: number) => (
    <PilePlace place={index === 0 ? t.play.nextInPile : String(index + 1)} isEnd={index === 0} />
  );

  const discarded = cards.discarded.flatMap((cardId, index) => {
    const card = find(cardId);
    return card ? [{ card, index, type: card.type }] : [];
  });
  const collapsed = collapsePile(discarded);
  const hidden = discarded.length - collapsed.filter((entry) => 'card' in entry).length;
  const discardedItem = ({ card, index }: (typeof discarded)[number]) => {
    const isFirst = index === cards.discarded.length - 1;
    return (
      <MageCardItem
        key={index}
        card={card}
        lead={
          <PilePlace
            place={
              index === 0 ? t.play.lastInPile : isFirst ? t.play.firstInPile : String(index + 1)
            }
            isEnd={index === 0 || isFirst}
          />
        }
        actions={
          <>
            {moveButton('takeBack', index, card, <HandIcon />)}
            {destroyButton('discarded', index, card)}
          </>
        }
        effect={effectOf(card)}
        question={question('discarded', index, card)}
        {...opening(`discarded ${String(index)}`)}
      />
    );
  };

  return (
    <Sheet title={format(t.play.mageCards, { name: localize(mage.name) })} onClose={onClose} tall>
      <div className="wide:grid wide:grid-cols-2 wide:gap-7">
        <div>
          <section aria-label={t.play.hand}>
            <PileTitle count={cards.hand.length}>{t.play.hand}</PileTitle>
            {cards.hand.length === 0 && (
              <p className="text-sm text-slate-400">{t.play.emptyHand}</p>
            )}
            <ul>
              {groupHand(cards.hand, find).map(({ card, count, index }) => (
                <MageCardItem
                  key={card.id}
                  card={card}
                  lead={
                    <span className="w-7 shrink-0 text-center text-lg font-extrabold text-slate-50">
                      {count}
                    </span>
                  }
                  actions={
                    <>
                      {moveButton('discard', index, card, <DiscardIcon />)}
                      {destroyButton('hand', index, card)}
                    </>
                  }
                  effect={effectOf(card)}
                  question={question('hand', index, card)}
                  {...opening(`hand ${card.id}`)}
                />
              ))}
            </ul>
          </section>
        </div>
        <div>
          <section aria-label={t.play.deck} className={`${SECTION} wide:mt-0 wide:border-0`}>
            <PileTitle
              count={cards.deck.length}
              action={
                <button
                  type="button"
                  disabled={!canDraw(cards)}
                  onClick={() => draw(onDrawMageCard, lookedAt - 1)}
                  className={TEXT_BUTTON}
                >
                  {t.play.drawCard}
                </button>
              }
            >
              {t.play.deck}
            </PileTitle>
            {cards.deck.length === 0 && (
              <p className="text-sm text-slate-400">{t.play.emptyMageDeck}</p>
            )}
            <ol>
              {nextCards.map(({ card, index }) => (
                <MageCardItem
                  key={index}
                  card={card}
                  lead={deckPlace(index)}
                  actions={
                    <>
                      {moveButton('discardFromDeck', index, card, <DiscardIcon />)}
                      {destroyButton('deck', index, card)}
                    </>
                  }
                  question={question('deck', index, card)}
                  {...opening(`deck ${String(index)}`)}
                />
              ))}
              {canLookFurther && (
                <HiddenCardItem
                  place={lookedAt === 0 ? t.play.nextInPile : String(lookedAt + 1)}
                  isEnd={lookedAt === 0}
                  actions={
                    <IconButton
                      tooltip={t.play.showCard}
                      label={format(t.play.cardAction, {
                        action: t.play.showCard,
                        card: format(t.play.hiddenCardNumber, { n: lookedAt + 1 }),
                      })}
                      icon={<EyeIcon />}
                      className={PLACE_LOOKS.mages}
                      onClick={() => {
                        onLookAtDeck(seat, lookedAt + 1);
                        setOpenKey(`deck ${String(lookedAt)}`);
                        setLookedAt(lookedAt + 1);
                      }}
                    />
                  }
                />
              )}
            </ol>
          </section>
          <section aria-label={t.play.discardPile} className={SECTION}>
            <PileTitle
              count={cards.discarded.length}
              action={
                <div className="flex items-center gap-2">
                  {!wide && hidden > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAll(!showAll)}
                      className={TEXT_BUTTON}
                    >
                      {showAll ? t.play.showLess : format(t.play.showMore, { n: hidden })}
                    </button>
                  )}
                  <IconButton
                    tooltip={t.play.shuffleIntoDeck}
                    label={format(t.play.cardAction, {
                      action: t.play.shuffleIntoDeck,
                      card: t.play.discardPile,
                    })}
                    icon={<ShuffleIcon />}
                    disabled={!canDraw(cards)}
                    className={PLACE_LOOKS.mages}
                    onClick={shuffleDeck}
                  />
                </div>
              }
            >
              {t.play.discardPile}
            </PileTitle>
            {discarded.length === 0 && (
              <p className="text-sm text-slate-400">{t.play.noMageDiscard}</p>
            )}
            <ol>
              {wide || showAll
                ? discarded.map(discardedItem)
                : collapsed.map((entry, index) =>
                    'card' in entry ? (
                      discardedItem(entry.card)
                    ) : (
                      <HiddenCardsGap key={`gap ${String(index)}`} count={entry.hidden} />
                    ),
                  )}
            </ol>
          </section>
        </div>
      </div>
      <button
        type="button"
        disabled={!canRefillHand(cards)}
        onClick={() => draw(onRefillHand, 0)}
        className="mt-4 min-h-12 w-full rounded-xl bg-violet-600 px-4 font-bold text-white enabled:hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-400"
      >
        {format(t.play.refillHand, { n: HAND_SIZE })}
      </button>
    </Sheet>
  );
}
