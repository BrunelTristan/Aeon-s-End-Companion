import type { TurnOrder, TurnOrderCard } from '@domain/turn-order/TurnOrder';
import type { Messages } from '@presentation/i18n/en';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { NEMESIS_STYLE, playerStyle, WILD_STYLE } from './turnOrderStyles';

const CHIP =
  'flex h-10 w-8 items-center justify-center rounded-lg text-[15px] font-extrabold wide:h-11 wide:w-8.5';

function describe(
  card: TurnOrderCard,
  t: Messages,
): { short: string; name: string; style: string } {
  switch (card.kind) {
    case 'player': {
      const n = card.seat + 1;
      return {
        short: String(n),
        name: format(t.prepare.player, { n }),
        style: playerStyle(card.seat),
      };
    }
    case 'nemesis':
      return { short: t.play.nemesisLetter, name: t.prepare.nemesis, style: NEMESIS_STYLE };
    case 'wild':
      return { short: t.play.wildLetter, name: t.play.wildCard, style: WILD_STYLE };
  }
}

/** The cards drawn this round, the current one outlined, then a blank for each card left. */
export function TurnOrderTrack({ turnOrder: { deck, drawn } }: { turnOrder: TurnOrder }) {
  const t = useMessages();
  return (
    <ol aria-label={t.play.turnOrder} className="flex gap-1.25 wide:gap-1.75">
      {drawn.map((card, index) => {
        const { short, name, style } = describe(card, t);
        const current = index === drawn.length - 1;
        return (
          <li
            key={index}
            aria-current={current ? 'step' : undefined}
            className={`${CHIP} ${style} ${current ? 'outline-2 outline-offset-2 outline-violet-400' : ''}`}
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
