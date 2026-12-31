import type { MarketPile } from '@domain/market/MarketSolver';
import { format } from '@presentation/i18n/format';
import { costRuleLabel } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import type { ReactNode } from 'react';
import { CARD_STYLES } from './cardStyles';
import { CardText } from './CardText';
import { BanIcon, DiceIcon } from './icons';
import { Sheet } from './Sheet';

interface PileActions {
  busy: boolean;
  /** Why the last re-draw failed, if it did. */
  alert?: ReactNode;
  onRedraw: () => void;
  onBan: () => void;
}

interface CardSheetProps {
  pile: MarketPile;
  /** What can be done with the pile; before the draw, the card is only there to be read. */
  actions?: PileActions;
  onClose: () => void;
}

/** A market card's text, with the actions on its pile. It stays open to show the replacement. */
export function CardSheet({ pile, actions, onClose }: CardSheetProps) {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const { card } = pile;
  const style = CARD_STYLES[card.type];
  return (
    <Sheet
      onClose={onClose}
      title={
        <span className="flex items-start gap-3">
          <span className="min-w-0 flex-1">
            <span className={`block text-xs font-bold tracking-wider uppercase ${style.accent}`}>
              {t.cardType[card.type]} · {boxName(card.expansionId)}
            </span>
            <span className="block text-xl">{name(card.name)}</span>
          </span>
          <span
            aria-label={format(t.cost.aether, { cost: card.cost })}
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${style.badge}`}
          >
            {card.cost}
          </span>
        </span>
      }
    >
      <div className="space-y-3">
        <div className={`rounded-xl border p-3 ${style.panel}`}>
          <CardText text={name(card.text)} />
        </div>
        {actions && <PileControls slot={pile.slot} {...actions} />}
      </div>
    </Sheet>
  );
}

function PileControls({
  slot,
  busy,
  alert,
  onRedraw,
  onBan,
}: PileActions & { slot: MarketPile['slot'] }) {
  const t = useMessages();
  return (
    <>
      <p className="text-sm text-slate-400">
        {format(t.game.slotRule, {
          type: t.cardTypeNoun[slot.type],
          rule: costRuleLabel(slot.cost, t),
        })}
      </p>
      {alert}
      <button
        type="button"
        disabled={busy}
        onClick={onRedraw}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 font-bold text-white disabled:opacity-60"
      >
        <DiceIcon />
        {t.game.redrawCard}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onBan}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-red-900 bg-red-950/60 font-semibold text-red-200 disabled:opacity-60"
      >
        <BanIcon />
        {t.game.banCard}
      </button>
      <p className="text-xs text-slate-400">{t.game.banHint}</p>
    </>
  );
}
