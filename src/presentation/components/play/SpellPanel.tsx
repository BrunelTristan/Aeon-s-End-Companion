import type { ReactNode } from 'react';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { useLocalize } from '@presentation/state/useLocalize';
import { CARD_STYLES } from '../cardStyles';
import { CardText } from '../CardText';

interface SpellPanelProps {
  card: PlayerCard;
  /** Beside its name. */
  note?: string | undefined;
  /** What to do with it, on its right. */
  action: ReactNode;
  /** Under its text. */
  effect?: ReactNode;
}

/** On a phone, the text may appear past the bottom of the screen. */
const reveal = (panel: HTMLElement | null) => panel?.scrollIntoView?.({ block: 'nearest' });

/** The name and the text of a spell, with a button. */
export function SpellPanel({ card, note, action, effect }: SpellPanelProps) {
  const localize = useLocalize();
  return (
    <div
      ref={reveal}
      className="relative flex w-full scroll-my-3 items-start gap-1.5 wide:max-w-90!"
    >
      <div
        className={`min-w-0 flex-1 rounded-[10px] border px-2.5 py-1.5 *:leading-snug ${CARD_STYLES[card.type].panel}`}
      >
        <p className={`text-sm font-bold ${CARD_STYLES[card.type].accent}`}>
          {localize(card.name)}
          {note && <span className="text-xs font-normal text-slate-300"> {note}</span>}
        </p>
        <CardText text={localize(card.text)} />
        {effect}
      </div>
      {action}
    </div>
  );
}
