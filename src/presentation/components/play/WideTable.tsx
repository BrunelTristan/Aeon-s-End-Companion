import { MAGE_LIFE } from '@domain/battle/Battle';
import { currentTurn } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { HeaderButton } from '../HeaderButton';
import { HeartIcon, HomeIcon } from '../icons';
import { MageAbility } from '../MageAbility';
import { MAGE_COLUMNS } from '../mageColumns';
import { GUTTER } from '../Screen';
import { SettingsButton } from '../SettingsButton';
import { Breaches } from './Breaches';
import { ChargeBars } from './ChargeBars';
import { GraveholdTile } from './GraveholdTile';
import { LifeStepper } from './LifeStepper';
import { MarketBand } from './MarketSummary';
import { NemesisDeckBar } from './NemesisDeckBar';
import { PlayerNumber } from './PlayerNumber';
import { seatedMages, turnMessage, type TableProps } from './tableProps';
import { TurnButton } from './TurnButton';
import { TurnOrderTrack } from './TurnOrderTrack';
import { WideNemesisCards } from './WideNemesisCards';

/** The table on a tablet or computer, in bands: turns, nemesis, mages, then Gravehold and market. */
export function WideTable({
  setup,
  battle,
  onDrawTurn,
  onNextCard,
  onChangeLife,
  onChangeCard,
  onDiscardCard,
  onQuit,
}: TableProps) {
  const t = useMessages();
  const name = useLocalize();
  const turn = currentTurn(battle.turnOrder);
  const { nemesisCards } = battle;
  const nemesisName = name(setup.nemesis.name);

  return (
    <div className={`flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-3 ${GUTTER}`}>
      <header className="flex shrink-0 items-center gap-1">
        <div className="mr-2 flex min-h-15 flex-1 items-center gap-4 rounded-xl border border-slate-700 bg-slate-900 py-1.5 pr-1.5 pl-3">
          <TurnOrderTrack turnOrder={battle.turnOrder} />
          <p aria-hidden="true" className="min-w-0 flex-1 text-lg font-semibold text-violet-200">
            {turnMessage(turn, t)}
          </p>
          <TurnButton battle={battle} onDrawTurn={onDrawTurn} onNextCard={onNextCard} />
        </div>
        <HeaderButton label={t.play.quit} onClick={onQuit}>
          <HomeIcon />
        </HeaderButton>
        <SettingsButton />
      </header>

      <main className="flex flex-1 flex-col gap-3">
        <section
          aria-label={t.prepare.nemesis}
          className={`flex min-h-20 shrink-0 flex-col justify-center gap-3 rounded-xl border bg-[#200618] px-5 py-2 ${turn?.kind === 'nemesis' ? 'border-rose-400 ring-1 ring-rose-400' : 'border-rose-900'}`}
        >
          <div className="flex items-center gap-7">
            <div>
              <p className="text-[13px] font-bold text-rose-300">{t.prepare.nemesis}</p>
              <h2 className="text-[26px] leading-tight font-bold text-rose-100">{nemesisName}</h2>
            </div>
            {battle.nemesisLife === null ? (
              <p className="text-lg font-semibold text-rose-200">{t.game.specialHealth}</p>
            ) : (
              <LifeStepper
                name={nemesisName}
                life={battle.nemesisLife}
                onChange={(change) => onChangeLife({ kind: 'nemesis' }, change)}
                buttonWidth="w-12"
                className="shrink-0 gap-1"
              >
                <span className="min-w-21 text-center text-5xl">{battle.nemesisLife}</span>
              </LifeStepper>
            )}
            <div className="ml-auto max-w-118 min-w-0 flex-1 text-right text-sm text-rose-200">
              {nemesisCards ? (
                <>
                  <NemesisDeckBar play={nemesisCards} />
                  <p aria-hidden="true" className="mt-1.5">
                    {nemesisCards.deck.length === 1
                      ? t.play.cardLeft
                      : format(t.play.cardsLeft, { n: nemesisCards.deck.length })}
                  </p>
                </>
              ) : (
                <p>{t.play.physicalDeck}</p>
              )}
            </div>
          </div>
          {nemesisCards && (
            <WideNemesisCards
              play={nemesisCards}
              onChangeCard={onChangeCard}
              onDiscardCard={onDiscardCard}
            />
          )}
        </section>

        <ul
          aria-label={t.prepare.mages}
          className={`grid flex-1 grid-cols-2 gap-3 ${MAGE_COLUMNS[setup.choices.playerCount]}`}
        >
          {seatedMages(setup, battle).map(({ seat, mage, state }) => {
            const mageName = name(mage.name);
            const playing = turn?.kind === 'player' && turn.seat === seat;
            return (
              <li
                key={seat}
                className={`flex flex-col gap-2.5 rounded-xl border bg-slate-900 px-4 py-3 text-slate-200 *:max-w-160 ${playing ? 'border-violet-400 ring-1 ring-violet-400' : 'border-slate-700'}`}
              >
                <div className="flex items-center gap-2.5">
                  <PlayerNumber seat={seat} className="size-7 rounded-md text-[17px]" />
                  <div className="min-w-0">
                    <h2 className="text-xl leading-tight font-bold text-slate-50">{mageName}</h2>
                    <p className="text-[13px] text-slate-300">{name(mage.title)}</p>
                  </div>
                </div>
                <LifeStepper
                  name={mageName}
                  life={state.life}
                  max={MAGE_LIFE}
                  onChange={(change) => onChangeLife({ kind: 'mage', seat }, change)}
                  buttonWidth="w-14 min-[1100px]:w-16"
                  className="max-w-90! justify-between"
                >
                  <span className="flex items-center gap-1.5 text-4xl">
                    <HeartIcon />
                    {state.life}
                  </span>
                </LifeStepper>
                <div className="flex-1 space-y-1.5 min-[1100px]:min-h-25 min-[1100px]:flex-none">
                  <MageAbility
                    mage={mage}
                    charges={
                      <ChargeBars charges={state.charges} max={mage.charges} barSize="h-3 w-5.5" />
                    }
                  />
                </div>
                <Breaches breaches={state.breaches} />
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 gap-3">
          <GraveholdTile
            life={battle.graveholdLife}
            onChange={(change) => onChangeLife({ kind: 'gravehold' }, change)}
            className="w-47.5 rounded-xl min-[1100px]:w-57.5"
          />
          <MarketBand market={setup.market} />
        </div>
      </main>
    </div>
  );
}
