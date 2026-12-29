import { MAGE_LIFE } from '@domain/battle/Battle';
import { awaitsPlayer, currentTurn, playingSeat } from '@domain/turn-order/TurnOrder';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { useComputerScreen, useLargeScreen } from '@presentation/state/useWideScreen';
import { CardText } from '../CardText';
import { HeaderButton } from '../HeaderButton';
import { HeartIcon, HomeIcon } from '../icons';
import { MAGE_COLUMNS } from '../mageColumns';
import { GUTTER } from '../Screen';
import { SettingsButton } from '../SettingsButton';
import { BreachList, BreachRow } from './Breaches';
import { ChargeBox } from './ChargeBox';
import { CounterBox } from './CounterBox';
import { DiscardPileButton } from './DiscardPileButton';
import { GraveholdTile } from './GraveholdTile';
import { MarketBand } from './MarketBand';
import { NemesisDeckBar } from './NemesisDeckBar';
import { NemesisTokenBox } from './NemesisTokenBox';
import { PlayerNumber } from './PlayerNumber';
import { countedPiles, seatedMages, turnMessage, type TableProps } from './tableProps';
import { TurnButton } from './TurnButton';
import { TurnOrderZone } from './TurnOrderZone';
import { useNemesisToken } from './useNemesisToken';
import { useShownSideDeck } from './useShownSideDeck';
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
  onLoseSideCardTokens,
  onChangeCharges,
  onActivatePower,
  onChangeBreach,
  onChangeCard,
  onDiscardCard,
  onOpenPile,
  onDiscardTop,
  onReturnCard,
  onChangeMarketPile,
  openMarketCard,
  onOpenMarketCard,
  onQuit,
}: TableProps) {
  const t = useMessages();
  const name = useLocalize();
  const computer = useComputerScreen();
  // Up to three cards in a row are always wide enough for every action on the breaches.
  const complete = useLargeScreen() || setup.mages.length < 4;
  const { nemesisCards, turnOrder } = battle;
  const choosing = awaitsPlayer(turnOrder);
  const nemesisName = name(setup.nemesis.name);
  const token = useNemesisToken(setup.nemesis, battle);
  const sideDeck = useShownSideDeck(setup.nemesis, battle);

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
            className="min-w-0 flex-1 text-[15px] leading-tight font-semibold text-violet-200 min-[1100px]:text-lg"
          >
            {turnMessage(turnOrder, t)}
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
          className={`flex min-h-20 shrink-0 flex-col justify-center gap-3 rounded-xl border bg-[#200618] px-5 py-2 ${currentTurn(turnOrder)?.kind === 'nemesis' ? 'border-rose-400 ring-1 ring-rose-400' : 'border-rose-900'}`}
        >
          {/* With tokens, the deck goes on a line of its own until the screen is wide enough for both. */}
          <div
            className={`flex items-center ${token ? 'flex-wrap gap-x-7 gap-y-2.5 min-[1280px]:flex-nowrap' : 'gap-7'}`}
          >
            <div className={`flex items-center ${token ? 'gap-5' : 'gap-7'}`}>
              <div>
                <p className="text-[13px] font-bold text-rose-300">{t.prepare.nemesis}</p>
                <h2 className="text-[26px] leading-tight font-bold text-rose-100">{nemesisName}</h2>
              </div>
              {token && (
                <div className="flex shrink-0 items-center gap-3">
                  <NemesisTokenBox
                    token={token}
                    onChange={onChangeNemesisTokens}
                    className="h-15 w-37.5 shrink-0 min-[1100px]:w-42.5"
                    numberSize="text-4xl"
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
              className={`ml-auto min-w-0 flex-1 text-right text-sm text-rose-200 ${token ? 'basis-full min-[1280px]:max-w-118 min-[1280px]:basis-0' : 'max-w-118'}`}
            >
              {nemesisCards ? (
                <div className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <NemesisDeckBar play={nemesisCards} />
                    <p aria-hidden="true" className="mt-1.5">
                      {nemesisCards.deck.length === 1
                        ? t.play.cardLeft
                        : format(t.play.cardsLeft, { n: nemesisCards.deck.length })}
                    </p>
                  </div>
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
                <div className="flex-1 space-y-1.5 min-[1100px]:min-h-25 min-[1100px]:flex-none">
                  <h3 className="font-bold">{name(mage.abilityName)}</h3>
                  <CardText text={name(mage.ability)} />
                </div>
                {computer ? (
                  <BreachList seated={seated} onChangeBreach={onChangeBreach} complete={complete} />
                ) : (
                  <BreachRow seated={seated} onChangeBreach={onChangeBreach} />
                )}
              </li>
            );
          })}
        </ul>

        <MarketBand
          piles={countedPiles(setup, battle)}
          openIndex={openMarketCard}
          onOpen={onOpenMarketCard}
          onChangeMarketPile={onChangeMarketPile}
        />
      </main>
    </div>
  );
}
