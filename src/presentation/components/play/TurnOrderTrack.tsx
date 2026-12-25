import type { TurnOrder, TurnOrderCard } from '@domain/turn-order/TurnOrder';
import type { Messages } from '@presentation/i18n/en';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';

const CHIP =
  'flex h-10 w-8 items-center justify-center rounded-lg text-[15px] font-extrabold wide:h-11 wide:w-8.5';

function describe(card: TurnOrderCard, t: Messages): { short: string; name: string } {
  switch (card.kind) {
    case 'player': {
      const n = card.seat + 1;
      return { short: String(n), name: format(t.prepare.player, { n }) };
    }
    case 'nemesis':
      return { short: t.play.nemesisLetter, name: t.prepare.nemesis };
    case 'wild':
      return { short: t.play.wildLetter, name: t.play.wildCard };
  }
}

/** The cards drawn this round, the current one outlined, then a blank for each card left. */
export function TurnOrderTrack({ turnOrder: { deck, drawn } }: { turnOrder: TurnOrder }) {
  const t = useMessages();
  return (
    <ol aria-label={t.play.turnOrder} className="flex gap-1.25 wide:gap-1.75">
      {drawn.map((card, index) => {
        const { short, name } = describe(card, t);
        const current = index === drawn.length - 1;
        const color =
          card.kind === 'nemesis' ? 'bg-rose-800 text-white' : 'bg-slate-200 text-slate-950';
        return (
          <li
            key={index}
            aria-current={current ? 'step' : undefined}
            className={`${CHIP} ${color} ${current ? 'ring-3 ring-violet-400 ring-inset' : ''}`}
          >
            <span aria-hidden="true">{short}</span>
            <span className="sr-only">{name}</span>
          </li>
        );
      })}
      {deck.map((_, index) => (
        <li
          key={drawn.length + index}
          aria-hidden="true"
          className={`${CHIP} border border-dashed border-slate-600`}
        />
      ))}
    </ol>
  );
}
