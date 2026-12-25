import type { CardCounter } from '@domain/battle/NemesisPlay';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { CardText } from '../CardText';
import { CounterBadge, CounterStepper } from './CounterStepper';
import { NEMESIS_CARD_STYLES, RESOLVED, TRIGGERED, TRIGGERED_BADGE } from './nemesisCardStyles';
import { NemesisCardText } from './NemesisCardText';
import { ResolvedMark } from './ResolvedMark';
import { triggeredPowerText } from './triggeredPowerText';
import type { SeenCard } from './useCardsInPlay';

interface NemesisCardPanelProps {
  seen: SeenCard;
  /** Says that the power has just lost a token. */
  tokenRemoved: boolean;
  onChange: (counter: CardCounter, change: number) => void;
  /** Only when the players may discard the card, which is not during the nemesis turn. */
  onDiscard?: (() => void) | undefined;
}

/** A nemesis card in full: its text, and what is counted on it. */
export function NemesisCardPanel({
  seen: { card, state, status, active, justRevealed, triggered, dead },
  tokenRemoved,
  onChange,
  onDiscard,
}: NemesisCardPanelProps) {
  const t = useMessages();
  const localize = useLocalize();
  const name = localize(card.name);
  const text = localize(card.text);
  const style = NEMESIS_CARD_STYLES[state.type];
  const plain = active ? style.current : status === 'resolved' ? RESOLVED : style.tile;
  const badge = triggered ? TRIGGERED_BADGE : style.badge;

  return (
    <div
      className={`rounded-xl px-3 pt-2 pb-2.5 ${triggered ? TRIGGERED : `text-slate-100 ${plain}`} ${dead ? 'opacity-50' : ''}`}
    >
      <div className="flex min-h-11 items-center gap-2">
        {status === 'resolved' && <ResolvedMark />}
        <div className="min-w-0 flex-1">
          {!triggered && (
            <p className={`text-xs font-bold ${style.accent}`}>{t.nemesisCardType[state.type]}</p>
          )}
          <h3 className="text-lg leading-tight font-bold">{name}</h3>
          {triggered && <p className="text-sm font-bold">{t.play.powerTriggers}</p>}
        </div>
        {state.type === 'minion' && (
          <CounterStepper
            name={name}
            counter="life"
            value={state.life}
            badge={badge}
            onChange={(change) => onChange('life', change)}
          />
        )}
        {state.type === 'power' &&
          (onDiscard ? (
            <CounterStepper
              name={name}
              counter="tokens"
              value={state.tokens}
              badge={badge}
              onChange={(change) => onChange('tokens', change)}
            />
          ) : (
            <CounterBadge
              counter="tokens"
              value={state.tokens}
              className={`${triggered ? 'size-11 text-2xl' : 'size-9 text-xl'} ${badge}`}
            />
          ))}
      </div>
      {(state.shield > 0 || card.shield !== undefined) && (
        <div className="flex items-center justify-between text-sm">
          <span>{t.play.shieldLabel}</span>
          <CounterStepper
            name={name}
            counter="shield"
            value={state.shield}
            badge="rounded-lg bg-slate-200 text-slate-950"
            onChange={(change) => onChange('shield', change)}
          />
        </div>
      )}
      {text && (
        <div className={`mt-1 ${triggered ? 'font-semibold' : ''}`}>
          {triggered ? (
            <CardText text={triggeredPowerText(text)} />
          ) : (
            <NemesisCardText
              text={text}
              type={state.type}
              tokens={card.power ?? 0}
              justRevealed={justRevealed}
            />
          )}
        </div>
      )}
      {tokenRemoved && !triggered && (
        <p className={`mt-1 text-xs font-semibold ${style.accent}`}>{t.play.tokenRemoved}</p>
      )}
      {onDiscard && (
        <button
          type="button"
          aria-label={format(t.play.discardNamed, { name })}
          onClick={onDiscard}
          className="mt-2 min-h-11 w-full rounded-xl border border-current/40 text-sm font-semibold hover:bg-white/10"
        >
          {t.play.discardCard}
        </button>
      )}
    </div>
  );
}
