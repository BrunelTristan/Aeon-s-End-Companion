import { MAGE_LIFE } from '@domain/battle/Battle';
import { awaitsFirstCards } from '@domain/battle/ExtraPile';
import { awaitsPlayer, currentTurn, playingSeat } from '@domain/turn-order/TurnOrder';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { useComputerScreen, useLargeScreen } from '@presentation/state/useWideScreen';
import { AppMenu } from '../AppMenu';
import { DifficultyModeBadge } from '../DifficultyModeBadge';
import { HeartIcon } from '../icons';
import { MAGE_COLUMNS } from '../mageColumns';
import { NemesisNameButton } from '../NemesisNameButton';
import { GUTTER } from '../Screen';
import { BreachesAndHand } from './BreachesAndHand';
import { ChargeBox } from './ChargeBox';
import { CounterBox } from './CounterBox';
import { DiscardPileButton } from './DiscardPileButton';
import { ExtraPileButton } from './ExtraPileButton';
import { FillBand } from './FillBand';
import { GainBand } from './GainBand';
import { GraveholdTile } from './GraveholdTile';
import { MarketBand } from './MarketBand';
import { NemesisDeckBar } from './NemesisDeckBar';
import { NemesisTokenBox } from './NemesisTokenBox';
import { PlayerNumber } from './PlayerNumber';
import { PowerButton } from './PowerButton';
import { SideBoardButton } from './SideBoardButton';
import { SidePileButton } from './SidePileButton';
import { countedPiles, seatedMages, turnMessage, type TableProps } from './tableProps';
import { TurnButton } from './TurnButton';
import { TurnOrderZone } from './TurnOrderZone';
import { UndoButton } from './UndoButton';
import { useNemesisToken } from './useNemesisToken';
import { useShownSideDeck } from './useShownSideDeck';
import { useShownSidePile } from './useShownSidePile';
import { WideNemesisCards } from './WideNemesisCards';

/** The table on a tablet or computer, in bands: Gravehold and turns, nemesis, mages, then market. After a wild card, a tap on a mage gives them the turn. */
export function WideTable({
  setup,
  battle,
  onOpenTurnOrder,
  onDrawTurn,
  onChoosePlayer,
  onNextCard,
  onChangeLife,
  onChangeNemesisTokens,
  onOpenSideBoard,
  onLoseSideCardTokens,
  onOpenSidePile,
  onSufferEmptySidePile,
  onChangeCharges,
  onActivatePower,
  onChangeBreach,
  onPrepSpell,
  onCastSpell,
  onRevealDecks,
  onChangeCard,
  onDiscardCard,
  onOpenPile,
  onDiscardTop,
  onReturnCard,
  onOpenNemesis,
  onOpenPower,
  onOpenMageCards,
  gaining,
  onToggleGaining,
  onGain,
  onMoveGained,
  filling,
  onOpenFilling,
  onCloseFilling,
  onPutOnExtraPile,
  onMoveExtraPileCard,
  onSufferEmptyPile,
  onOpenExtraPile,
  onChangeMarketPile,
  openMarketCard,
  onOpenMarketCard,
  lastAction,
  onUndo,
}: TableProps) {
  const t = useMessages();
  const name = useLocalize();
  const computer = useComputerScreen();
  // Up to three cards in a row are always wide enough for every action on the breaches.
  const complete = useLargeScreen() || setup.mages.length < 4;
  const { nemesisCards, turnOrder, extraPile } = battle;
  const choosing = awaitsPlayer(turnOrder);
  const nemesisName = name(setup.nemesis.name);
  const token = useNemesisToken(setup.nemesis, battle);
  const sideDeck = useShownSideDeck(setup.nemesis, battle);
  const sidePile = useShownSidePile(battle);
  const besideLife = token !== null || sidePile !== null || extraPile !== null;
  const piles = countedPiles(setup, battle);

  return (
    <div className={`flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-3 ${GUTTER}`}>
      <header className="flex shrink-0 items-center gap-1">
        <GraveholdTile
          life={battle.graveholdLife}
          onChange={(change) => onChangeLife({ kind: 'gravehold' }, change)}
          className="mr-2 w-32.5 self-stretch rounded-xl min-[1100px]:w-42.5 min-[1280px]:w-47.5"
        />
        <div className="mr-2 flex min-h-15 flex-1 items-center gap-4 rounded-xl border border-slate-700 bg-slate-900 p-1.5">
          <TurnOrderZone turnOrder={turnOrder} onOpen={onOpenTurnOrder} />
          <p
            aria-hidden="true"
            className="min-w-0 flex-1 text-[13px] leading-tight font-semibold text-violet-200 min-[800px]:text-[15px] min-[1100px]:text-lg"
          >
            {turnMessage(battle, t)}
          </p>
          {/* The market may be out of sight on a computer. On a tablet there is no room, and it is in sight. */}
          {extraPile && !filling && awaitsFirstCards(extraPile) && (
            <button
              type="button"
              onClick={onOpenFilling}
              className="hidden min-h-12 rounded-xl bg-rose-800 px-5 text-[15px] font-bold text-white hover:bg-rose-700 min-[1100px]:block"
            >
              {t.extraPile[extraPile.rule.type].fillCards}
            </button>
          )}
          <TurnButton battle={battle} onDrawTurn={onDrawTurn} onNextCard={onNextCard} />
        </div>
        <UndoButton lastAction={lastAction} onUndo={onUndo} />
        <AppMenu />
      </header>

      <main className="flex flex-1 flex-col gap-3">
        <section
          aria-label={t.prepare.nemesis}
          className={`flex min-h-20 shrink-0 flex-col justify-center gap-3 rounded-xl border bg-[#200618] px-5 py-2 ${currentTurn(turnOrder)?.kind === 'nemesis' ? 'border-rose-400 ring-1 ring-rose-400' : 'border-rose-900'}`}
        >
          {/* The deck goes on a line of its own until the screen is wide enough for both, even with a long name. Tokens, side cards or an extra pile need more room. */}
          <div
            className={`flex flex-wrap items-center gap-x-7 gap-y-2.5 ${besideLife ? 'min-[1280px]:flex-nowrap' : 'min-[1100px]:flex-nowrap'}`}
          >
            <div className={`flex items-center ${besideLife ? 'gap-5' : 'gap-7'}`}>
              <div className="relative">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-bold text-rose-300">{t.prepare.nemesis}</p>
                  <DifficultyModeBadge mode={setup.choices.difficultyMode} />
                </div>
                <h2 className="text-[26px] leading-tight font-bold text-rose-100">
                  <NemesisNameButton nemesis={setup.nemesis} onOpen={onOpenNemesis} />
                </h2>
              </div>
              {token && (
                <div className="flex shrink-0 items-center gap-3">
                  <NemesisTokenBox
                    token={token}
                    {...(setup.nemesis.sideBoard && {
                      before: (
                        <SideBoardButton
                          board={setup.nemesis.sideBoard}
                          token={token}
                          onOpen={onOpenSideBoard}
                        />
                      ),
                    })}
                    onChange={onChangeNemesisTokens}
                    className="h-15 w-37.5 shrink-0 min-[1100px]:w-42.5"
                    numberSize="text-4xl"
                  />
                </div>
              )}
              {sidePile && (
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="text-sm leading-tight font-semibold text-rose-200"
                  >
                    {t.sidePile[sidePile.rule.type].name}
                  </span>
                  <SidePileButton
                    pile={sidePile}
                    onOpenSidePile={onOpenSidePile}
                    onSufferEmptySidePile={onSufferEmptySidePile}
                    className="h-15 min-w-22"
                  />
                </div>
              )}
              {extraPile && (
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="text-sm leading-tight font-semibold text-rose-200"
                  >
                    {t.extraPile[extraPile.rule.type].short}
                  </span>
                  <ExtraPileButton
                    pile={extraPile}
                    onFill={onOpenFilling}
                    className="h-15 min-w-22"
                  />
                </div>
              )}
              {battle.nemesisLife === null ? (
                <p className="text-lg font-semibold text-rose-200">{t.game.specialHealth}</p>
              ) : (
                <CounterBox
                  look="nemesis"
                  name={nemesisName}
                  value={battle.nemesisLife}
                  onChange={(change) => onChangeLife({ kind: 'nemesis' }, change)}
                  className="h-15 w-50 shrink-0"
                  numberSize="text-5xl"
                />
              )}
            </div>
            <div
              className={`ml-auto min-w-0 flex-1 basis-full text-right text-sm text-rose-200 ${besideLife ? 'min-[1280px]:max-w-118 min-[1280px]:basis-0' : 'min-[1100px]:max-w-118 min-[1100px]:basis-0'}`}
            >
              {nemesisCards ? (
                <div className="flex items-center gap-4">
                  <NemesisDeckBar play={nemesisCards} className="min-w-0 flex-1" />
                  <DiscardPileButton count={nemesisCards.discarded.length} onOpen={onOpenPile} />
                </div>
              ) : (
                <p>{t.play.physicalDeck}</p>
              )}
            </div>
          </div>
          {nemesisCards && (
            <WideNemesisCards
              play={nemesisCards}
              sideDeck={sideDeck}
              extraPile={extraPile}
              onOpenFilling={onOpenFilling}
              onLoseSideCardTokens={onLoseSideCardTokens}
              onChangeCard={onChangeCard}
              onDiscardCard={onDiscardCard}
              onDiscardTop={onDiscardTop}
              onReturnCard={onReturnCard}
            />
          )}
        </section>

        <ul
          aria-label={t.prepare.mages}
          className={`grid flex-1 grid-cols-2 gap-3 ${MAGE_COLUMNS[setup.choices.playerCount]}`}
        >
          {seatedMages(setup, battle).map((seated) => {
            const { seat, mage, state } = seated;
            const mageName = name(mage.name);
            const playing = seat === playingSeat(turnOrder);
            return (
              <li
                key={seat}
                className={`relative flex flex-col gap-2.5 rounded-xl border bg-slate-900 px-4 py-3 text-slate-200 *:max-w-160 has-[h2>button:hover]:bg-slate-800/70 ${playing ? 'border-violet-400 ring-1 ring-violet-400' : 'border-slate-700'}`}
              >
                <div className="flex items-center gap-2.5">
                  <PlayerNumber seat={seat} className="size-7 rounded-md text-[17px]" />
                  <div className="min-w-0">
                    <h2 className="text-xl leading-tight font-bold text-slate-50">
                      {choosing ? (
                        // Covers the whole card, under the counters and the breaches.
                        <button
                          type="button"
                          onClick={() => onChoosePlayer(seat)}
                          className="text-left after:absolute after:inset-0 after:rounded-xl"
                        >
                          {mageName}
                        </button>
                      ) : (
                        mageName
                      )}
                    </h2>
                    <p className="text-[13px] text-slate-300">{name(mage.title)}</p>
                  </div>
                </div>
                <CounterBox
                  look="mage"
                  name={mageName}
                  value={state.life}
                  max={MAGE_LIFE}
                  onChange={(change) => onChangeLife({ kind: 'mage', seat }, change)}
                  className="h-14 max-w-90! shrink-0"
                  numberSize="text-4xl"
                  icon={<HeartIcon />}
                />
                <ChargeBox
                  seated={seated}
                  onChangeCharges={onChangeCharges}
                  onActivatePower={onActivatePower}
                  className="h-12 max-w-90! shrink-0"
                />
                <h3 className="flex-1 min-[1100px]:flex-none">
                  <PowerButton mage={mage} onOpen={() => onOpenPower(seat)} className="w-full" />
                </h3>
                <BreachesAndHand
                  seated={seated}
                  breaches={computer ? (complete ? 'completeList' : 'list') : 'row'}
                  onChangeBreach={onChangeBreach}
                  onPrepSpell={onPrepSpell}
                  onCastSpell={onCastSpell}
                  onRevealDecks={onRevealDecks}
                  onOpenCards={(cardId) => onOpenMageCards(seat, cardId)}
                  gaining={seat === gaining?.seat}
                  onToggleGaining={() => onToggleGaining(seat)}
                />
              </li>
            );
          })}
        </ul>

        {gaining ? (
          <GainBand
            seat={gaining.seat}
            gained={gaining.gained}
            piles={piles}
            extraPile={extraPile}
            onOpenExtraPile={onOpenExtraPile}
            onGain={onGain}
            onMoveGained={onMoveGained}
            onClose={() => onToggleGaining(gaining.seat)}
          />
        ) : filling && extraPile ? (
          <FillBand
            {...filling}
            piles={piles}
            extraPile={extraPile}
            settingUp={currentTurn(turnOrder) === null}
            onPutOnExtraPile={onPutOnExtraPile}
            onMoveExtraPileCard={onMoveExtraPileCard}
            onSufferEmptyPile={onSufferEmptyPile}
            onOpenExtraPile={onOpenExtraPile}
            onClose={onCloseFilling}
          />
        ) : (
          <MarketBand
            piles={piles}
            extraPile={extraPile}
            onOpenExtraPile={onOpenExtraPile}
            onOpenFilling={onOpenFilling}
            openIndex={openMarketCard}
            onOpen={onOpenMarketCard}
            onChangeMarketPile={onChangeMarketPile}
          />
        )}
      </main>
    </div>
  );
}
