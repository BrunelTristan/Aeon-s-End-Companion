import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CounterBadge } from './CounterStepper';
import { NEMESIS_CARD_STYLES, RESOLVED, TRIGGERED } from './nemesisCardStyles';
import type { SeenCard } from './useCardsInPlay';

const HALF =
  'flex h-11 flex-1 items-center px-3 text-2xl leading-none font-bold text-white aria-disabled:cursor-default aria-disabled:text-white/30';

/** With more tokens than this, a number is easier to read than dots. */
const MAX_DOTS = 5;

/** One dot per power token the card started with; the tokens still there are filled. */
function TokenDots({ tokens, max }: { tokens: number; max: number }) {
  const t = useMessages();
  const dots = Math.max(tokens, max);
  if (dots > MAX_DOTS) {
    return (
      <CounterBadge
        counter="tokens"
        value={tokens}
        className={`h-8 min-w-8 text-lg ${NEMESIS_CARD_STYLES.power.badge}`}
      />
    );
  }
  return (
    <span className="flex gap-1.5">
      {Array.from({ length: dots }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`size-4.5 rounded-full border-2 border-amber-300 ${index < tokens ? 'bg-amber-300' : ''}`}
        />
      ))}
      <span className="sr-only">{format(t.play.tokens, { n: tokens })}</span>
    </span>
  );
}

interface NemesisCardTileProps {
  seen: SeenCard;
  onChange: (counter: CardCounter, change: number) => void;
  onOpen: () => void;
}

/**
 * A nemesis card on a phone, when the nemesis does not have the room. The name opens the card; below it, the left
 * half removes life from a minion and the right half adds some.
 */
export function NemesisCardTile({
  seen: { card, state, status, active, triggered, dead },
  onChange,
  onOpen,
}: NemesisCardTileProps) {
  const t = useMessages();
  const name = useLocalize()(card.name);
  const style = NEMESIS_CARD_STYLES[state.type];
  const plain = active ? style.current : status === 'resolved' ? RESOLVED : style.tile;
  const look = triggered ? TRIGGERED : `text-slate-50 ${plain}`;

  if (state.type !== 'minion') {
    return (
      <button
        type="button"
        onClick={onOpen}
        className={`flex size-full flex-col items-center rounded-xl px-2 ${look}`}
      >
        <strong className="flex min-h-11 items-center text-[13px] leading-tight">{name}</strong>{' '}
        <span className="flex h-11 items-center text-xs leading-tight font-bold">
          {triggered ? (
            t.play.powerTriggers
          ) : state.type === 'attack' ? (
            <span className={style.accent}>{t.nemesisCardType.attack}</span>
          ) : (
            <TokenDots tokens={state.tokens ?? 0} max={card.power ?? 0} />
          )}
        </span>
      </button>
    );
  }

  return (
    <div className={`rounded-xl ${look} ${dead ? 'opacity-60' : ''}`}>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-11 w-full items-center justify-center gap-1.5 px-2 text-[13px] leading-tight font-bold"
      >
        {name}
        {state.shield > 0 && (
          <CounterBadge counter="shield" value={state.shield} className="text-sm" />
        )}
      </button>
      <div className="relative flex">
        <button
          type="button"
          aria-label={format(t.play.removeLife, { name })}
          aria-disabled={!state.life}
          onClick={() => onChange('life', -1)}
          className={`${HALF} justify-start`}
        >
          −
        </button>
        <button
          type="button"
          aria-label={format(t.play.addLife, { name })}
          onClick={() => onChange('life', 1)}
          className={`${HALF} justify-end`}
        >
          +
        </button>
        <span
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <CounterBadge counter="life" value={state.life} className="text-[28px]" />
        </span>
      </div>
    </div>
  );
}
