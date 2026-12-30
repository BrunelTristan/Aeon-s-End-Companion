import type { ReactNode } from 'react';
import type { NemesisPlay } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { IconButton } from '../IconButton';
import { ArrowDownIcon, ArrowUpIcon, DiscardIcon, EyeIcon, PileTopIcon } from '../icons';
import { PLACE_LOOKS } from '../placeLooks';
import { HiddenCardItem } from './HiddenCardItem';
import { HiddenCardsGap } from './HiddenCardsGap';
import { PileCardItem } from './PileCardItem';
import { PileTitle } from './PileTitle';
import type { DeckActions, PileActions } from './tableProps';
import { useFindNemesisCard } from './useFindNemesisCard';
import { visibleDeck, type DeckLine } from './visibleDeck';

interface NemesisDeckSectionProps
  extends Pick<DeckActions, 'onShowCard' | 'onMoveCard'>, Pick<PileActions, 'onDiscardTop'> {
  play: NemesisPlay;
  /** The card shown in full. */
  openId: string | null;
  onToggle: (cardId: string) => void;
}

/** The nemesis deck: its next cards and its last one, with what the players' cards can do to them. */
export function NemesisDeckSection({
  play: { deck },
  openId,
  onToggle,
  onShowCard,
  onMoveCard,
  onDiscardTop,
}: NemesisDeckSectionProps) {
  const t = useMessages();
  const localize = useLocalize();
  const find = useFindNemesisCard();
  const last = deck.length - 1;

  const line = ({ index, state, canShow, canMoveUp, canMoveDown }: DeckLine) => {
    const card = state.seen ? find(state.cardId) : undefined;
    const name = card ? localize(card.name) : format(t.play.hiddenCardNumber, { n: index + 1 });
    const button = (tooltip: string, icon: ReactNode, onClick: () => void) => ({
      tooltip,
      label: format(t.play.cardAction, { action: tooltip, card: name }),
      icon,
      onClick,
      className: PLACE_LOOKS.nemesis,
    });
    const place = {
      place:
        index === 0 ? t.play.nextInPile : index === last ? t.play.lastInPile : String(index + 1),
      isEnd: index === 0 || index === last,
    };
    const actions = (
      <>
        {canShow && (
          <IconButton {...button(t.play.showCard, <EyeIcon />, () => onShowCard(index))} />
        )}
        {canMoveUp && (
          <IconButton
            {...button(t.play.moveUp, <ArrowUpIcon />, () => onMoveCard(index, index - 1))}
          />
        )}
        {canMoveDown && (
          <IconButton
            {...button(t.play.moveDown, <ArrowDownIcon />, () => onMoveCard(index, index + 1))}
          />
        )}
        {index === 0 && (
          <IconButton
            tooltip={t.play.discardTop}
            icon={<DiscardIcon />}
            onClick={onDiscardTop}
            className={PLACE_LOOKS.nemesis}
          />
        )}
        {index === last && index > 0 && (
          <IconButton {...button(t.play.putOnDeck, <PileTopIcon />, () => onMoveCard(index, 0))} />
        )}
      </>
    );
    return card ? (
      <PileCardItem
        key={state.cardId}
        card={card}
        state={state}
        tier={state.tier}
        {...place}
        open={openId === card.id}
        onToggle={() => onToggle(card.id)}
        actions={actions}
      />
    ) : (
      <HiddenCardItem key={state.cardId} tier={state.tier} {...place} actions={actions} />
    );
  };

  return (
    <section aria-label={t.play.nemesisDeckTitle}>
      <PileTitle count={deck.length}>{t.play.nemesisDeckTitle}</PileTitle>
      {deck.length === 0 && <p className="text-sm text-slate-400">{t.play.emptyDeck}</p>}
      <ol>
        {visibleDeck(deck).map((entry) =>
          'card' in entry ? line(entry.card) : <HiddenCardsGap key="gap" count={entry.hidden} />,
        )}
      </ol>
    </section>
  );
}
