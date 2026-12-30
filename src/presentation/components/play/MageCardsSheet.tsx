import { useState, type ReactNode } from 'react';
import { canDraw, canRefillHand, HAND_SIZE, type DestroyZone } from '@domain/battle/MageCards';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';
import { IconButton } from '../IconButton';
import { DestroyIcon, DiscardIcon, HandIcon } from '../icons';
import { Sheet } from '../Sheet';
import { collapsePile } from './collapsePile';
import { groupHand } from './groupHand';
import { HiddenCardsGap } from './HiddenCardsGap';
import { MageCardItem } from './MageCardItem';
import { PilePlace } from './PilePlace';
import { PileTitle } from './PileTitle';
import type { MageCardActions, SeatedMage } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

interface MageCardsSheetProps extends MageCardActions {
  seated: SeatedMage;
  /** The card in hand shown in full at first. */
  firstCardId: string | undefined;
  onClose: () => void;
}

const SECTION = 'mt-2 border-t border-slate-800';
const DESTROY_BUTTON = 'border-rose-800 text-rose-300 enabled:hover:bg-rose-950';
const TEXT_BUTTON =
  'min-h-11 rounded-[10px] border border-violet-600 px-3 text-[13px] font-semibold text-violet-300 enabled:hover:bg-slate-800 disabled:border-slate-700 disabled:text-slate-500';

/** The hand, the deck and the discard pile of a mage. Prepped spells will come with the breaches. */
export function MageCardsSheet({
  seated: { seat, mage, state },
  firstCardId,
  onMoveMageCard,
  onDestroyMageCard,
  onDrawMageCard,
  onRefillHand,
  onClose,
}: MageCardsSheetProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  const wide = useWideScreen();
  const { cards } = state;
  const [openKey, setOpenKey] = useState(firstCardId === undefined ? null : `hand ${firstCardId}`);
  const [showAll, setShowAll] = useState(false);
  /** The card just destroyed on top of the deck: the players could not see which one it was. */
  const [destroyedTop, setDestroyedTop] = useState<PlayerCard | null>(null);

  const opening = (key: string) => ({
    open: openKey === key,
    onToggle: () => setOpenKey(openKey === key ? null : key),
  });
  const moveButton = (
    move: 'discard' | 'takeBack',
    index: number,
    { name }: PlayerCard,
    icon: ReactNode,
  ) => (
    <IconButton
      tooltip={t.play.moveMageCard[move]}
      label={format(t.play.cardAction, { action: t.play.moveMageCard[move], card: localize(name) })}
      icon={icon}
      onClick={() => {
        // The places of a pile change: another card would open instead.
        if (move === 'takeBack') setOpenKey(null);
        onMoveMageCard(seat, move, index);
      }}
    />
  );

  const destroyButton = (from: DestroyZone, index: number, { name }: PlayerCard) => (
    <IconButton
      tooltip={t.play.destroyMageCard}
      label={format(t.play.cardAction, { action: t.play.destroyMageCard, card: localize(name) })}
      icon={<DestroyIcon />}
      className={DESTROY_BUTTON}
      onClick={() => {
        if (from === 'discarded') setOpenKey(null);
        onDestroyMageCard(seat, from, index);
      }}
    />
  );
  const destroyTop = () => {
    setDestroyedTop(find(cards.deck[0] ?? '') ?? null);
    onDestroyMageCard(seat, 'deck', 0);
  };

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
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!canDraw(cards)}
                    onClick={() => onDrawMageCard(seat)}
                    className={TEXT_BUTTON}
                  >
                    {t.play.drawCard}
                  </button>
                  <IconButton
                    tooltip={t.play.destroyTopMageCard}
                    icon={<DestroyIcon />}
                    disabled={cards.deck.length === 0}
                    className={DESTROY_BUTTON}
                    onClick={destroyTop}
                  />
                </div>
              }
            >
              {t.play.deck}
            </PileTitle>
            {cards.deck.length === 0 && (
              <p className="text-sm text-slate-400">{t.play.emptyMageDeck}</p>
            )}
            <p role="status" className="text-sm text-rose-300">
              {destroyedTop &&
                format(t.play.destroyedMageCard, { card: localize(destroyedTop.name) })}
            </p>
          </section>
          <section aria-label={t.play.discardPile} className={SECTION}>
            <PileTitle
              count={cards.discarded.length}
              action={
                !wide &&
                hidden > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAll(!showAll)}
                    className={TEXT_BUTTON}
                  >
                    {showAll ? t.play.showLess : format(t.play.showMore, { n: hidden })}
                  </button>
                )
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
        onClick={() => onRefillHand(seat)}
        className="mt-4 min-h-12 w-full rounded-xl bg-violet-600 px-4 font-bold text-white enabled:hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-400"
      >
        {format(t.play.refillHand, { n: HAND_SIZE })}
      </button>
    </Sheet>
  );
}
