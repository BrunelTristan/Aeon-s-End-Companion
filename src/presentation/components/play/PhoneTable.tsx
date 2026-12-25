import type { ReactNode } from 'react';
import { currentTurn } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { HeaderButton } from '../HeaderButton';
import { HeartIcon, HomeIcon } from '../icons';
import { SettingsButton } from '../SettingsButton';
import { Breaches } from './Breaches';
import { ChargeBars } from './ChargeBars';
import { GraveholdTile } from './GraveholdTile';
import { MarketStrip } from './MarketSummary';
import { NemesisDeckBar } from './NemesisDeckBar';
import { PhoneNemesisCards } from './PhoneNemesisCards';
import { PlayerNumber } from './PlayerNumber';
import { seatedMages, turnMessage, type SeatedMage, type TableProps } from './tableProps';
import { TurnButton } from './TurnButton';
import { TurnOrderTrack } from './TurnOrderTrack';

/** A life total: a number for the eye, with its unit for a screen reader. */
function Life({
  value,
  className,
  children,
}: {
  value: number;
  className: string;
  children?: ReactNode;
}) {
  const t = useMessages();
  return (
    <strong className={`flex shrink-0 items-center gap-1 leading-none font-bold ${className}`}>
      {children}
      <span aria-hidden="true">{value}</span>
      <span className="sr-only">{format(t.play.life, { n: value })}</span>
    </strong>
  );
}

function NemesisPanel({
  setup: { nemesis },
  battle: { nemesisLife: life, nemesisCards, turnOrder },
  onChangeCard,
  onOpenCard,
}: Pick<TableProps, 'setup' | 'battle' | 'onChangeCard' | 'onOpenCard'>) {
  const playing = currentTurn(turnOrder)?.kind === 'nemesis';
  const t = useMessages();
  const name = useLocalize();
  return (
    <section
      aria-label={t.prepare.nemesis}
      className={`flex shrink-0 flex-col gap-2 rounded-xl bg-[#200618] px-3 ${playing ? 'grow border-2 border-rose-400 py-3' : 'min-h-18 border border-rose-900 py-2'} ${playing && nemesisCards ? 'justify-start' : 'justify-center'}`}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          {playing && (
            <p aria-hidden="true" className="text-[13px] font-semibold text-rose-300">
              {t.play.nemesisTurn}
            </p>
          )}
          <h2
            className={`leading-tight font-bold text-rose-100 ${playing ? 'text-2xl' : 'text-[17px]'}`}
          >
            {name(nemesis.name)}
          </h2>
          {!nemesisCards && <p className="text-xs text-rose-200">{t.play.physicalDeck}</p>}
        </div>
        {life === null ? (
          <span className="shrink-0 text-sm font-semibold text-rose-200">
            {t.game.specialHealth}
          </span>
        ) : (
          <Life
            value={life}
            className={!playing ? 'text-[34px]' : nemesisCards ? 'text-[42px]' : 'text-6xl'}
          />
        )}
      </div>
      {nemesisCards && (
        <>
          <NemesisDeckBar play={nemesisCards} />
          <PhoneNemesisCards
            play={nemesisCards}
            onChangeCard={onChangeCard}
            onOpenCard={onOpenCard}
          />
        </>
      )}
    </section>
  );
}

function PlayingMage({ seated: { seat, mage, state } }: { seated: SeatedMage }) {
  const t = useMessages();
  const name = useLocalize();
  return (
    <li className="flex flex-1 flex-col justify-between gap-2 rounded-xl border-2 border-violet-400 bg-slate-900 px-3 py-2.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p aria-hidden="true" className="text-[13px] font-semibold text-violet-300">
            {format(t.play.playerTurn, { n: seat + 1 })}
          </p>
          <h2 className="text-2xl leading-tight font-bold text-slate-50">{name(mage.name)}</h2>
        </div>
        <Life value={state.life} className="text-[42px]">
          <HeartIcon />
        </Life>
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>{name(mage.abilityName)}</span>
        <ChargeBars charges={state.charges} max={mage.charges} barSize="h-3 w-6" />
      </div>
      <Breaches breaches={state.breaches} />
    </li>
  );
}

function MageRow({ seated: { seat, mage, state } }: { seated: SeatedMage }) {
  const name = useLocalize();
  return (
    <li className="flex min-h-13 shrink-0 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1">
      <PlayerNumber seat={seat} className="size-5.5 rounded-md text-sm" />
      <div className="min-w-0 flex-1 space-y-1.25">
        <h2 className="line-clamp-2 text-sm leading-tight font-bold text-slate-50">
          {name(mage.name)}
        </h2>
        <ChargeBars charges={state.charges} max={mage.charges} barSize="h-1.75 w-3.5" />
      </div>
      <Breaches breaches={state.breaches} compact />
      <Life value={state.life} className="w-11.5 justify-end text-[23px]">
        <HeartIcon />
      </Life>
    </li>
  );
}

/** The table on a phone: whoever plays gets the room, the others keep one line each. */
export function PhoneTable({
  setup,
  battle,
  onDrawTurn,
  onNextCard,
  onChangeLife,
  onChangeCard,
  onOpenCard,
  onQuit,
}: TableProps) {
  const t = useMessages();
  const turn = currentTurn(battle.turnOrder);
  const mages = seatedMages(setup, battle);
  const playingSeat = turn?.kind === 'player' ? turn.seat : null;
  const playing = mages.find(({ seat }) => seat === playingSeat);

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 pt-2.5">
        <div className="flex h-12 shrink-0 gap-1.5">
          <GraveholdTile
            life={battle.graveholdLife}
            onChange={(change) => onChangeLife({ kind: 'gravehold' }, change)}
            className="w-23 rounded-xl"
          />
          <MarketStrip market={setup.market} />
          <div className="flex items-center">
            <HeaderButton label={t.play.quit} onClick={onQuit}>
              <HomeIcon />
            </HeaderButton>
            <SettingsButton />
          </div>
        </div>
        <main className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-2.5">
          <NemesisPanel
            setup={setup}
            battle={battle}
            onChangeCard={onChangeCard}
            onOpenCard={onOpenCard}
          />
          {(turn === null || turn.kind === 'wild') && (
            <p
              aria-hidden="true"
              className="flex min-h-20 flex-1 items-center justify-center rounded-xl border-2 border-dashed border-violet-400/60 px-6 text-center text-lg font-semibold text-balance text-violet-200"
            >
              {turnMessage(turn, t)}
            </p>
          )}
          <ul
            aria-label={t.prepare.mages}
            className={`flex flex-col gap-2 ${playing ? 'flex-1' : 'shrink-0'}`}
          >
            {playing && <PlayingMage seated={playing} />}
            {mages
              .filter((seated) => seated !== playing)
              .map((seated) => (
                <MageRow key={seated.seat} seated={seated} />
              ))}
          </ul>
        </main>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 border-t border-slate-800 bg-[#0b1223] px-3 py-2">
        <TurnOrderTrack turnOrder={battle.turnOrder} />
        <TurnButton battle={battle} onDrawTurn={onDrawTurn} onNextCard={onNextCard} />
      </div>
    </>
  );
}
