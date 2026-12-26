import type { TurnOrderCard } from '@domain/turn-order/TurnOrder';
import type { Messages } from '@presentation/i18n/en';
import { format } from '@presentation/i18n/format';
import { NEMESIS_STYLE, playerStyle, WILD_STYLE } from './turnOrderStyles';

interface TurnCardLook {
  /** The number or letter on the card. */
  short: string;
  name: string;
  style: string;
}

/** How a turn order card looks and is called. */
export function describeTurnCard(card: TurnOrderCard, t: Messages): TurnCardLook {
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
