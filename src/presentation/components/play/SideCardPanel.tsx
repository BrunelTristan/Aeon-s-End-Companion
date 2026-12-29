import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from '../CardText';
import { NemesisTokenIcon } from '../icons';
import { RESOLVED } from './nemesisCardStyles';
import { ResolvedMark } from './ResolvedMark';
import { useFindNemesisCard } from './useFindNemesisCard';
import type { ShownSideDeck } from './useShownSideDeck';

interface SideCardPanelProps {
  sideCard: NonNullable<ShownSideDeck['current']>;
  sideDeck: ShownSideDeck;
  onLoseTokens: () => void;
}

/**
 * The side card to resolve now, with what caused it and a button that removes the tokens it costs
 * the nemesis. A card draws one whatever the number of tokens, and a phone does not show its text at that moment.
 */
export function SideCardPanel({
  sideCard: {
    state: { by, position, total },
    card,
  },
  sideDeck: { type, loss, paid, from, token },
  onLoseTokens,
}: SideCardPanelProps) {
  const t = useMessages();
  const localize = useLocalize();
  const causeCard = useFindNemesisCard()(by ?? '');
  const cause = causeCard
    ? localize(causeCard.name)
    : format(t.play.sideCardFrom, { n: from, token: token.name });
  return (
    <div className="rounded-xl border-2 border-orange-400 bg-orange-950 px-3 pt-2 pb-2.5 text-slate-100">
      <div className="flex min-h-11 items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-orange-300">
            {total > 1
              ? format(t.sideDeck[type].position, { n: position, total })
              : t.sideDeck[type].card}{' '}
            · {cause}
          </p>
          <h3 className="text-lg leading-tight font-bold">{localize(card.name)}</h3>
        </div>
        {loss > 0 && (
          <button
            type="button"
            aria-label={format(t.play.sideCardLoss, { n: loss, token: token.name })}
            aria-disabled={paid}
            onClick={onLoseTokens}
            className={`flex h-11 min-w-16 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-xl font-bold ${paid ? `cursor-default text-slate-300 ${RESOLVED}` : 'border border-orange-400 bg-orange-800 text-white hover:bg-orange-700'}`}
          >
            {/* The same look as a card already resolved. */}
            {paid && <ResolvedMark />}−{loss}
            {!paid && <NemesisTokenIcon look={token.look} />}
          </button>
        )}
      </div>
      <div className="mt-1">
        <CardText text={localize(card.text)} />
      </div>
    </div>
  );
}
