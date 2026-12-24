import type { SupplyCard } from '@domain/catalog/SupplyCard';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from './cardStyles';
import { CardText } from './CardText';
import { BanIcon, DiceIcon } from './icons';

interface MarketCardProps {
  card: SupplyCard;
  busy: boolean;
  onRedraw: () => void;
  onBan: () => void;
}

/** A whole market card with the actions on its pile, for a wide screen: nothing to open. */
export function MarketCard({ card, busy, onRedraw, onBan }: MarketCardProps) {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const style = CARD_STYLES[card.type];
  const cardName = name(card.name);
  const actionButton =
    'flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-60';
  return (
    <article className={`flex h-full flex-col gap-2 rounded-xl border p-3 ${style.tile}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-bold ${style.accent}`}>
            {t.cardType[card.type]} · {boxName(card.expansionId)}
          </p>
          <h3 className="text-lg leading-snug font-bold wrap-break-word text-slate-50">
            {cardName}
          </h3>
        </div>
        <span
          role="img"
          aria-label={format(t.cost.aether, { cost: card.cost })}
          className={`flex size-9 shrink-0 items-center justify-center rounded-full font-extrabold ${style.badge}`}
        >
          {card.cost}
        </span>
      </div>
      {/* With enough width the buttons sit beside the text, which makes the card shorter. */}
      <div className="flex flex-1 flex-col gap-2 min-[1100px]:flex-row">
        <div className="min-w-0 flex-1 text-slate-50">
          <CardText text={name(card.text)} />
        </div>
        <div className="flex justify-end gap-2 self-end">
          <button
            type="button"
            aria-label={format(t.game.banNamed, { name: cardName })}
            title={t.game.banHint}
            disabled={busy}
            onClick={onBan}
            className={actionButton}
          >
            <BanIcon />
          </button>
          <button
            type="button"
            aria-label={format(t.game.redrawNamed, { name: cardName })}
            title={t.game.redrawCard}
            disabled={busy}
            onClick={onRedraw}
            className={actionButton}
          >
            <DiceIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
