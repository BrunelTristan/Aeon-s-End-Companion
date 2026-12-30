import { useMessages } from '@presentation/i18n/useMessages';
import { format } from '@presentation/i18n/format';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';
import { CARD_STYLES } from '../cardStyles';
import { IconButton } from '../IconButton';
import { CardsIcon, MarketIcon } from '../icons';
import { handNameSize } from '../tileNameSize';
import { groupHand } from './groupHand';
import type { SeatedMage } from './tableProps';
import { useFindPlayerCard } from './useFindPlayerCard';

interface HandTilesProps {
  seated: SeatedMage;
  /** Shows all the cards of the mage, with this one in full if there is one. */
  onOpen: (cardId?: string) => void;
  /** The spell to prep. */
  pickedId: string | undefined;
  /** A tap on a spell, to prep it. */
  onPick: (cardId: string) => void;
  /** This mage gains cards of the market. */
  gaining: boolean;
  onToggleGaining: () => void;
}

/**
 * The hand of a mage by name, then their deck and the button to gain a card. A tap on a spell picks it, to
 * prep it; on another card, it opens the cards of the mage. One line to swipe on a phone; on a wide screen as
 * many lines as needed, where both buttons keep the last places of the first one. Nothing when the
 * players turned the cards of the mages off.
 */
export function HandTiles({
  seated: { mage, state },
  onOpen,
  pickedId,
  onPick,
  gaining,
  onToggleGaining,
}: HandTilesProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindPlayerCard();
  const wide = useWideScreen();
  const shown = usePreferencesStore(({ mageCards }) => mageCards);
  const { hand, deck } = state.cards;
  if (!shown) return null;
  const tile =
    'relative flex h-11 items-center justify-center rounded-lg border text-[11px] leading-[1.15] font-bold';

  return (
    <div className="relative flex gap-1.5 wide:grid wide:max-w-90! wide:grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))]">
      {/* The end of the line fades, to show that it goes on. */}
      <ul
        aria-label={t.play.hand}
        className="flex min-w-0 flex-1 [scrollbar-width:none] gap-1.25 overflow-x-auto mask-r-from-[calc(100%-1rem)] pr-4 wide:contents"
      >
        {groupHand(hand, find).map(({ card, count }) => {
          const style = CARD_STYLES[card.type];
          const cardName = localize(card.name);
          const isSpell = card.type === 'spell';
          const picked = card.id === pickedId;
          return (
            <li key={card.id} className="flex shrink-0 wide:min-w-0">
              <button
                type="button"
                aria-haspopup={isSpell ? undefined : 'dialog'}
                aria-pressed={isSpell ? picked : undefined}
                onClick={() => (isSpell ? onPick : onOpen)(card.id)}
                className={`${tile} w-min min-w-18.5 gap-1 px-1 text-slate-50 wide:w-full wide:min-w-0 wide:px-0.5 ${picked ? 'border-violet-400 bg-violet-900 ring-1 ring-violet-400 ring-inset' : style.tile}`}
              >
                {count > 1 && (
                  <span className={`text-base leading-none ${style.accent}`}>{count}</span>
                )}{' '}
                <span
                  className={`line-clamp-3 wide:min-w-0 wide:wrap-break-word wide:hyphens-auto ${handNameSize(cardName)}`}
                >
                  {cardName}
                </span>
              </button>
            </li>
          );
        })}
        {hand.length === 0 && (
          <li className="flex h-11 items-center text-sm text-slate-400 wide:col-span-2">
            {t.play.emptyHand}
          </li>
        )}
      </ul>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={format(t.play.openMageCards, { name: localize(mage.name), n: deck.length })}
        onClick={() => onOpen()}
        className={`${tile} w-11 shrink-0 gap-1.5 border-violet-600 bg-slate-800 text-slate-100 hover:bg-slate-700 wide:col-start-[-3] wide:row-start-1 wide:w-full`}
      >
        <CardsIcon className="size-5" />
        {wide && <span className="text-[17px]">{deck.length}</span>}
      </button>
      <IconButton
        tooltip={t.play.gainCard}
        label={format(t.play.gainCardFor, { name: localize(mage.name) })}
        icon={<MarketIcon />}
        pressed={gaining}
        onClick={onToggleGaining}
        className={`border-violet-400 bg-violet-900 text-violet-50 enabled:hover:bg-violet-800 wide:col-start-[-2] wide:row-start-1 wide:w-full ${gaining ? 'ring-2 ring-violet-300' : ''}`}
      />
    </div>
  );
}
