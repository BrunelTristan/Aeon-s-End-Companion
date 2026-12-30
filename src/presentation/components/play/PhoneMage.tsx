import { useEffect, useRef } from 'react';
import { MAGE_LIFE } from '@domain/battle/Battle';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { ChevronDownIcon, HeartIcon } from '../icons';
import { CompactBreaches } from './Breaches';
import { BreachesAndHand } from './BreachesAndHand';
import { ChargeBox } from './ChargeBox';
import { Charges } from './Charges';
import { CounterBox } from './CounterBox';
import { PlayerNumber } from './PlayerNumber';
import { PowerButton } from './PowerButton';
import type { BreachActions, PowerActions, SeatedMage, SpellActions } from './tableProps';

interface PhoneMageProps extends PowerActions, BreachActions, SpellActions {
  seated: SeatedMage;
  /** It is this mage's turn: highlighted, even when another mage is open. */
  playing: boolean;
  /** Shown in full: the mage who plays, unless the players opened another one. */
  open: boolean;
  /** Opens this mage, or goes back to whoever plays. */
  onToggle: () => void;
  onChangeLife: (change: number) => void;
  /** Shows the text of the mage's power. */
  onOpenPower: () => void;
  /** Shows the cards of the mage, with one of the hand in full. */
  onOpenCards: (cardId?: string) => void;
  /** This mage gains cards of the market. */
  gaining: boolean;
  onToggleGaining: () => void;
}

/**
 * A mage on a phone: one line, or a full panel where life, charges and breaches can change. The mage who plays has the
 * panel; a tap on another one opens theirs instead. Only the highlight tells whose turn it is.
 */
export function PhoneMage({
  seated,
  playing,
  open,
  onToggle,
  onChangeLife,
  onOpenPower,
  onOpenCards,
  gaining,
  onToggleGaining,
  onChangeBreach,
  onPrepSpell,
  onCastSpell,
  onRevealDecks,
  ...powerActions
}: PhoneMageProps) {
  const { seat, mage, state } = seated;
  const t = useMessages();
  const localize = useLocalize();
  const item = useRef<HTMLLIElement>(null);
  const name = localize(mage.name);

  // Once open, by a tap or by a new turn, the panel may go past the bottom of the screen.
  useEffect(() => {
    if (open) item.current?.scrollIntoView?.({ block: 'nearest' });
  }, [open]);

  const highlight = playing ? 'border-2 border-violet-400' : 'border border-slate-700';
  const layout = open
    ? 'flex-1 justify-between gap-2 py-2.5'
    : 'min-h-13 shrink-0 justify-center py-1 has-[h2>button:hover]:bg-slate-800/70';

  return (
    <li
      ref={item}
      className={`relative flex flex-col rounded-xl bg-slate-900 px-3 ${highlight} ${layout}`}
    >
      <div className="flex items-center gap-2">
        {!open && <PlayerNumber seat={seat} className="size-5.5 rounded-md text-sm" />}
        {/* The button covers the whole line, but only the name's side of an open panel. */}
        <div className={`min-w-0 flex-1 ${open ? 'relative' : 'space-y-1.25'}`}>
          {open && (
            <p
              aria-hidden={playing}
              className={`flex items-center gap-1 text-[13px] font-semibold ${playing ? 'text-violet-300' : 'text-slate-300'}`}
            >
              {format(playing ? t.play.playerTurn : t.prepare.player, { n: seat + 1 })}
              {!playing && <ChevronDownIcon className="size-4 rotate-180" />}
            </p>
          )}
          <h2
            className={`leading-tight font-bold wrap-break-word text-slate-50 ${open ? 'text-2xl' : 'text-sm'}`}
          >
            {playing && open ? (
              name
            ) : (
              <button
                type="button"
                aria-expanded={open}
                onClick={onToggle}
                className="max-w-full text-left after:absolute after:inset-0"
              >
                {name}
              </button>
            )}
          </h2>
          {!open && <Charges state={state} compact />}
        </div>
        {open ? (
          <CounterBox
            look="mage"
            name={name}
            value={state.life}
            max={MAGE_LIFE}
            onChange={onChangeLife}
            className="h-14 w-42 shrink-0"
            numberSize="text-[38px]"
            icon={<HeartIcon />}
          />
        ) : (
          <>
            <CompactBreaches state={state} />
            <strong className="flex w-11.5 shrink-0 items-center justify-end gap-1 text-[23px] leading-none font-bold">
              <HeartIcon />
              <span aria-hidden="true">{state.life}</span>
              <span className="sr-only">{format(t.play.life, { n: state.life })}</span>
            </strong>
          </>
        )}
      </div>
      {open && (
        <>
          <div className="flex items-center justify-between gap-2">
            <PowerButton mage={mage} onOpen={onOpenPower} className="flex-1 text-sm" />
            <ChargeBox seated={seated} {...powerActions} className="h-12 w-42 shrink-0" />
          </div>
          <BreachesAndHand
            seated={seated}
            breaches="row"
            onChangeBreach={onChangeBreach}
            onPrepSpell={onPrepSpell}
            onCastSpell={onCastSpell}
            onRevealDecks={onRevealDecks}
            onOpenCards={onOpenCards}
            gaining={gaining}
            onToggleGaining={onToggleGaining}
          />
        </>
      )}
    </li>
  );
}
