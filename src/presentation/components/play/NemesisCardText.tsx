import type { CardInPlay } from '@domain/battle/NemesisPlay';
import { useMessages } from '@presentation/i18n/useMessages';
import { CardText } from '../CardText';
import { NEMESIS_CARD_STYLES } from './nemesisCardStyles';
import { withHeadings } from './withHeadings';

interface NemesisCardTextProps {
  text: string;
  type: CardInPlay['type'];
  /** Power tokens a power starts with; 0 for the other cards. */
  tokens: number;
  /** The card came into play this turn: its "Immediately" effect applies now, and never again. */
  justRevealed: boolean;
}

const isImmediate = (line: string) => line.startsWith('{immediately}');

/** The text of a nemesis card in play. The "Immediately" effect always comes first. */
export function NemesisCardText({ text, type, tokens, justRevealed }: NemesisCardTextProps) {
  const t = useMessages();
  const lines = text.split('\n');
  const immediate = lines.filter(isImmediate).join('\n');
  const others = lines.filter((line) => !isImmediate(line)).join('\n');

  return (
    <div className="space-y-1.5">
      {immediate && (
        <div
          className={
            justRevealed ? `font-semibold ${NEMESIS_CARD_STYLES[type].accent}` : 'opacity-50'
          }
        >
          {!justRevealed && <span className="sr-only">{t.play.resolved}</span>}
          <CardText text={withHeadings(immediate, tokens, t.cardHeading)} />
        </div>
      )}
      {others && <CardText text={withHeadings(others, tokens, t.cardHeading)} />}
    </div>
  );
}
