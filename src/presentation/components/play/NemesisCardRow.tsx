import { useLocalize } from '@presentation/state/useLocalize';
import { CounterBadge } from './CounterStepper';
import { NEMESIS_CARD_STYLES, RESOLVED } from './nemesisCardStyles';
import { ResolvedMark } from './ResolvedMark';
import type { SeenCard } from './useCardsInPlay';

/** A nemesis card on one line, while another one is being resolved. */
export function NemesisCardRow({ seen: { card, state, status, dead } }: { seen: SeenCard }) {
  const name = useLocalize();
  const style = NEMESIS_CARD_STYLES[state.type];
  const resolved = status === 'resolved';
  return (
    <div
      className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-1 ${resolved ? `text-slate-300 ${RESOLVED}` : `text-slate-50 ${style.tile}`} ${dead ? 'opacity-50' : ''}`}
    >
      {resolved && <ResolvedMark />}
      <h3 className="min-w-0 flex-1 text-sm leading-tight font-bold">{name(card.name)}</h3>
      {state.shield > 0 && (
        <CounterBadge counter="shield" value={state.shield} className="text-sm text-slate-200" />
      )}
      {state.type !== 'attack' && (
        <CounterBadge
          counter={state.type === 'minion' ? 'life' : 'tokens'}
          value={state.type === 'minion' ? state.life : state.tokens}
          className={`h-6.5 min-w-6.5 text-sm ${style.badge}`}
        />
      )}
    </div>
  );
}
