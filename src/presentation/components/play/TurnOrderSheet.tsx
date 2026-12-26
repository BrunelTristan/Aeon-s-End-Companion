import type { ReactNode } from 'react';
import { currentTurnIndex, type DeckCard, type TurnOrder } from '@domain/turn-order/TurnOrder';
import { canDiscard, type DeckPlace } from '@domain/turn-order/TurnOrderPiles';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { IconButton } from '../IconButton';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DestroyIcon,
  EyeIcon,
  PileBottomIcon,
  PileTopIcon,
  ShuffleIcon,
} from '../icons';
import { Sheet } from '../Sheet';
import { describeTurnCard } from './describeTurnCard';
import { TurnCard } from './TurnCard';

/** What the players can do with the turn order cards. Place 0 is the next card, or the first drawn. */
export interface TurnOrderActions {
  onShow: (which: number | 'all') => void;
  onMove: (from: number, to: number) => void;
  onDiscard: (index: number) => void;
  onReturn: (index: number, place: DeckPlace) => void;
}

interface TurnOrderSheetProps extends TurnOrderActions {
  turnOrder: TurnOrder;
  onClose: () => void;
}

interface CardLineProps {
  /** Null for a card face down. */
  card: DeckCard | null;
  name: string;
  hint: string | undefined;
  current?: boolean;
  children: ReactNode;
}

function CardLine({ card, name, hint, current = false, children }: CardLineProps) {
  return (
    <li aria-current={current ? 'step' : undefined} className="flex min-h-12 items-center gap-2">
      <TurnCard card={card} current={current} />
      <span className="min-w-0 flex-1 text-sm leading-tight font-semibold">
        {name} {hint && <span className="block text-xs text-violet-300">{hint}</span>}
      </span>
      {children}
    </li>
  );
}

const TITLE = 'flex min-h-11 items-center justify-between text-sm font-bold text-slate-300';
const EMPTY = 'py-2 text-sm text-slate-400';

/** Every turn order card on its own line, with what card effects can do to it. */
export function TurnOrderSheet({
  turnOrder,
  onShow,
  onMove,
  onDiscard,
  onReturn,
  onClose,
}: TurnOrderSheetProps) {
  const t = useMessages();
  const { deck, drawn } = turnOrder;
  const last = deck.length - 1;
  const current = currentTurnIndex(turnOrder);

  const button = (tooltip: string, card: string, icon: ReactNode, onClick: () => void) => ({
    tooltip,
    label: format(t.play.cardAction, { action: tooltip, card }),
    icon,
    onClick,
  });

  return (
    <Sheet title={t.play.turnOrder} onClose={onClose}>
      <div className="wide:grid wide:grid-cols-2 wide:gap-7">
        <section aria-label={t.play.drawPile}>
          <div className={TITLE}>
            <h3>{t.play.drawPile}</h3>
            {deck.some(({ seen }) => !seen) && (
              <button
                type="button"
                onClick={() => onShow('all')}
                className="min-h-11 px-1 text-violet-300"
              >
                {t.play.showAll}
              </button>
            )}
          </div>
          {deck.length === 0 && <p className={EMPTY}>{t.play.emptyDrawPile}</p>}
          <ol>
            {deck.map((card, index) => {
              const hint =
                index === 0 ? t.play.nextInPile : index === last ? t.play.lastInPile : undefined;
              if (!card.seen) {
                const place = format(t.play.hiddenCardNumber, { n: index + 1 });
                return (
                  <CardLine key={index} card={null} name={t.play.hiddenCard} hint={hint}>
                    <IconButton
                      {...button(t.play.showCard, place, <EyeIcon />, () => onShow(index))}
                      className="border-violet-600 text-violet-300"
                    />
                  </CardLine>
                );
              }
              const { name } = describeTurnCard(card, t);
              return (
                <CardLine key={index} card={card} name={name} hint={hint}>
                  {index === 0 && canDiscard(turnOrder) && (
                    <IconButton
                      {...button(t.play.discardCard, name, <DestroyIcon />, () => onDiscard(0))}
                    />
                  )}
                  {index === 0 && last > 0 && (
                    <IconButton
                      {...button(t.play.putAtBottom, name, <PileBottomIcon />, () =>
                        onMove(0, last),
                      )}
                    />
                  )}
                  {index > 0 && (
                    <IconButton
                      {...button(t.play.moveUp, name, <ArrowUpIcon />, () =>
                        onMove(index, index - 1),
                      )}
                    />
                  )}
                  {last > 0 && (
                    <IconButton
                      {...button(t.play.moveDown, name, <ArrowDownIcon />, () =>
                        onMove(index, index + 1),
                      )}
                      disabled={index === last}
                    />
                  )}
                </CardLine>
              );
            })}
          </ol>
        </section>

        <section aria-label={t.play.discardPile}>
          <h3 className={TITLE}>{t.play.putCardBack}</h3>
          {drawn.length === 0 && <p className={EMPTY}>{t.play.emptyDiscardPile}</p>}
          <ol>
            {drawn
              .map((card, index) => {
                const { name } = describeTurnCard(card, t);
                const back = (place: DeckPlace) => () => onReturn(index, place);
                return (
                  <CardLine
                    key={index}
                    card={card}
                    name={name}
                    hint={index === current ? t.play.currentTurnCard : undefined}
                    current={index === current}
                  >
                    <IconButton {...button(t.play.putOnTop, name, <PileTopIcon />, back('top'))} />
                    <IconButton
                      {...button(t.play.putAtBottom, name, <PileBottomIcon />, back('bottom'))}
                    />
                    <IconButton
                      {...button(t.play.shuffleIn, name, <ShuffleIcon />, back('shuffled'))}
                    />
                  </CardLine>
                );
              })
              .reverse()}
          </ol>
        </section>
      </div>
    </Sheet>
  );
}
