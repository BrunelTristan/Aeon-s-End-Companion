import type { ExtraPile } from '@domain/battle/ExtraPile';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardsIcon } from '../icons';
import { EXTRA_PILE_LOOK } from './extraPileLooks';
import type { CountedPile } from './tableProps';

/** The nine piles in one line: type (colour), cost, then the cards left. The extra pile comes last. A tap opens the market. */
export function MarketStrip({
  piles,
  extraPile,
  onOpen,
}: {
  piles: readonly CountedPile[];
  /** Null for a nemesis that adds no pile to the market. */
  extraPile: ExtraPile | null;
  onOpen: () => void;
}) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <div className="relative flex min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-1.25">
      <ul aria-label={t.prepare.market} className="flex min-w-0 flex-1 items-center gap-0.5">
        {piles.map(({ card, count, max }) => {
          const style = CARD_STYLES[card.type];
          return (
            <li
              key={card.id}
              className={`flex-1 overflow-hidden rounded-[3px] text-center leading-none font-extrabold ${style.tile} ${count === 0 ? 'opacity-40' : ''}`}
            >
              <span aria-hidden="true" className={`block py-0.75 text-[11px] ${style.badge}`}>
                {card.cost}
              </span>
              <span aria-hidden="true" className="block py-1 text-[13px] text-white">
                {count}
              </span>
              <span className="sr-only">
                {name(card.name)}, {t.cardType[card.type]},{' '}
                {format(t.cost.aether, { cost: card.cost })},{' '}
                {format(t.play.pileCards, { n: count, max })}
              </span>
            </li>
          );
        })}
        {extraPile && (
          // Wider than the others: it often has more than nine cards.
          <li
            className={`flex-[1.35] overflow-hidden rounded-[3px] border text-center leading-none font-extrabold ${EXTRA_PILE_LOOK}`}
          >
            <span
              aria-hidden="true"
              className="flex h-4.25 items-center justify-center bg-rose-300 text-[#200618]"
            >
              <CardsIcon className="size-3" strokeWidth={2.6} />
            </span>
            <span aria-hidden="true" className="block py-1 text-[13px] text-white">
              {extraPile.cards.length}
            </span>
            <span className="sr-only">
              {format(t.extraPile[extraPile.rule.type].count, { n: extraPile.cards.length })}
            </span>
          </li>
        )}
      </ul>
      <button
        type="button"
        aria-label={t.play.openMarket}
        aria-haspopup="dialog"
        onClick={onOpen}
        className="absolute inset-0 rounded-xl"
      />
    </div>
  );
}
