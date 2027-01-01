import { useEffect, useState } from 'react';
import { currentTurn } from '@domain/turn-order/TurnOrder';
import type { PastAction } from '@domain/battle/BattleHistory';
import { NemesisBoardSheet } from '@presentation/components/NemesisBoardSheet';
import { ExtraPileSheet } from '@presentation/components/play/ExtraPileSheet';
import { FillSheet } from '@presentation/components/play/FillSheet';
import { GainSheet } from '@presentation/components/play/GainSheet';
import { MageCardsSheet } from '@presentation/components/play/MageCardsSheet';
import { MarketSheet } from '@presentation/components/play/MarketSheet';
import { NemesisCardSheet } from '@presentation/components/play/NemesisCardSheet';
import { NemesisPileSheet } from '@presentation/components/play/NemesisPileSheet';
import { PhoneTable } from '@presentation/components/play/PhoneTable';
import { PowerSheet } from '@presentation/components/play/PowerSheet';
import { SideBoardSheet } from '@presentation/components/play/SideBoardSheet';
import { SidePileSheet } from '@presentation/components/play/SidePileSheet';
import { describeAction } from '@presentation/components/play/describeAction';
import { countedPiles, seatedMages, turnMessage } from '@presentation/components/play/tableProps';
import { TopCardsSheet } from '@presentation/components/play/TopCardsSheet';
import { TurnOrderSheet } from '@presentation/components/play/TurnOrderSheet';
import { useCardsInPlay } from '@presentation/components/play/useCardsInPlay';
import { useFindNemesisCard } from '@presentation/components/play/useFindNemesisCard';
import { useFindPlayerCard } from '@presentation/components/play/useFindPlayerCard';
import { useNemesisToken } from '@presentation/components/play/useNemesisToken';
import { useShownBattle } from '@presentation/components/play/useShownBattle';
import { WideTable } from '@presentation/components/play/WideTable';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { goBackTo } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';
import { useBattleActions } from '@presentation/state/useBattleActions';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';

/** The game being played: turn order, nemesis cards, life totals, charges, breaches and market. Leaving it keeps it: the main page leads back to it. */
export function PlayScreen() {
  const t = useMessages();
  const wide = useWideScreen();
  const actions = useBattleActions();
  const setup = useGameStore((state) => state.setup);
  /** The whole game, which the last action is about, even when a part of it is not shown. */
  const wholeBattle = useGameStore((state) => state.battle);
  const battle = useShownBattle();
  const pastAction = useGameStore((state) => state.pastActions.at(-1));
  const [turnOrderOpen, setTurnOrderOpen] = useState(false);
  const [pileOpen, setPileOpen] = useState(false);
  const [sideBoardOpen, setSideBoardOpen] = useState(false);
  const [sidePileOpen, setSidePileOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [marketCard, setMarketCard] = useState<number | null>(null);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [nemesisOpen, setNemesisOpen] = useState(false);
  const [openPowerSeat, setOpenPowerSeat] = useState<number | null>(null);
  const [openCards, setOpenCards] = useState<{ seat: number; cardId?: string } | null>(null);
  /** The window of the top cards takes the place of the one it was opened from, until it is closed. */
  const [decksRevealed, setDecksRevealed] = useState(false);
  /** The mage who gains cards of the market, and the last action before that. */
  const [gainer, setGainer] = useState<{ seat: number; since: PastAction | undefined } | null>(
    null,
  );
  /** Cards of the market go to the extra pile, with the last action before that. */
  const [filler, setFiller] = useState<{ since: PastAction | undefined } | null>(null);
  /** The window of the extra pile takes the place of the market on a phone, until it is closed. */
  const [extraPileOpen, setExtraPileOpen] = useState(false);
  const sideCard = battle?.sideDeck?.current ?? null;
  const cards = useCardsInPlay(battle?.nemesisCards ?? null, sideCard);
  const findCard = useFindNemesisCard();
  const findPlayerCard = useFindPlayerCard();
  const localize = useLocalize();
  const token = useNemesisToken(setup?.nemesis, battle);
  const openCard = cards.find(({ card }) => card.id === openCardId);
  const openPower = openPowerSeat === null ? undefined : setup?.mages[openPowerSeat];
  // A phone opens the whole market; a wide screen already shows it, and opens one card.
  const inMarketSheet = marketOpen && !wide;
  const openMarketCard = wide ? marketCard : null;
  const started = setup !== null && battle !== null && wholeBattle !== null;

  useEffect(() => {
    if (!started) goBackTo('home');
  }, [started]);

  if (!started) return null;

  const turn = turnMessage(battle, t);
  const resolving = sideCard
    ? findCard(sideCard.cardId)
    : cards.find(({ status }) => status === 'current')?.card;
  const mages = seatedMages(setup, battle);
  const openMage = mages.find(({ seat }) => seat === openCards?.seat);
  const lastGain =
    pastAction !== gainer?.since && pastAction?.action.kind === 'gainCard'
      ? pastAction.action
      : null;
  const gaining = gainer && {
    seat: gainer.seat,
    gained: lastGain?.seat === gainer.seat ? lastGain : null,
  };
  const gainActions = {
    onGain: (index: number | null) => {
      if (gainer) actions.gainCard(gainer.seat, index);
    },
    onMoveGained: actions.moveGainedCard,
  };
  const { extraPile } = battle;
  const fillAction = pastAction !== filler?.since ? pastAction?.action : undefined;
  const filling = filler && {
    session: filler,
    lastFill:
      fillAction?.kind === 'putOnExtraPile' || fillAction?.kind === 'sufferEmptyMarketPile'
        ? fillAction
        : null,
  };
  const closeFilling = () => setFiller(null);
  const openFilling = () => {
    setGainer(null);
    setMarketCard(null);
    setMarketOpen(false);
    setFiller({ since: pastAction });
  };
  const extraPileActions = {
    onPutOnExtraPile: actions.putOnExtraPile,
    onMoveExtraPileCard: actions.moveExtraPileCard,
    onSufferEmptyPile: actions.sufferEmptyMarketPile,
    onOpenExtraPile: () => setExtraPileOpen(true),
  };
  const lastAction = pastAction
    ? describeAction(pastAction, wholeBattle, { setup, t, localize, findCard, findPlayerCard })
    : null;
  const revealDecks = () => {
    actions.lookAtDecks(
      mages.map(({ seat }) => seat),
      1,
    );
    setDecksRevealed(true);
  };
  const Table = wide ? WideTable : PhoneTable;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">{t.play.title}</h1>
      <p role="status" className="sr-only">
        {resolving ? format(t.play.resolving, { turn, card: localize(resolving.name) }) : turn}
      </p>
      <Table
        setup={setup}
        battle={battle}
        onOpenTurnOrder={() => setTurnOrderOpen(true)}
        onDrawTurn={() => {
          setGainer(null);
          closeFilling();
          actions.drawTurn();
        }}
        onChoosePlayer={actions.choosePlayer}
        onNextCard={() => {
          closeFilling();
          actions.nextCard();
        }}
        onChangeLife={actions.changeLife}
        onChangeNemesisTokens={actions.changeNemesisTokens}
        onOpenSideBoard={() => setSideBoardOpen(true)}
        onLoseSideCardTokens={actions.loseSideCardTokens}
        onOpenSidePile={() => setSidePileOpen(true)}
        onSufferEmptySidePile={actions.sufferEmptySidePile}
        onChangeCharges={actions.changeCharges}
        onActivatePower={actions.activatePower}
        onChangeBreach={actions.changeBreach}
        onPrepSpell={actions.prepSpell}
        onCastSpell={actions.castSpell}
        onRevealDecks={revealDecks}
        onChangeCard={actions.changeCard}
        onDiscardCard={actions.discardCard}
        onOpenCard={setOpenCardId}
        onOpenPile={() => setPileOpen(true)}
        onDiscardTop={actions.discardTopCard}
        onReturnCard={actions.returnCard}
        onOpenNemesis={() => setNemesisOpen(true)}
        onOpenPower={setOpenPowerSeat}
        onOpenMageCards={(seat, cardId) => setOpenCards({ seat, ...(cardId && { cardId }) })}
        gaining={gaining}
        onToggleGaining={(seat) => {
          setMarketCard(null);
          closeFilling();
          setGainer(seat === gainer?.seat ? null : { seat, since: pastAction });
        }}
        {...gainActions}
        {...extraPileActions}
        filling={filling}
        onOpenFilling={openFilling}
        onCloseFilling={closeFilling}
        onChangeMarketPile={actions.changeMarketPile}
        onOpenMarket={() => setMarketOpen(true)}
        openMarketCard={openMarketCard}
        onOpenMarketCard={setMarketCard}
        lastAction={lastAction}
        onUndo={actions.undo}
      />
      {turnOrderOpen && (
        <TurnOrderSheet
          turnOrder={battle.turnOrder}
          onShow={actions.showTurnCards}
          onMove={actions.moveTurnCard}
          onDiscard={actions.discardTurnCard}
          onReturn={actions.returnTurnCard}
          onClose={() => setTurnOrderOpen(false)}
        />
      )}
      {pileOpen && battle.nemesisCards && (
        <NemesisPileSheet
          play={battle.nemesisCards}
          onDiscardTop={actions.discardTopCard}
          onReturnCard={actions.returnCard}
          onShowCard={actions.showDeckCard}
          onMoveCard={actions.moveDeckCard}
          onPutOnDeck={actions.putOnDeck}
          onDiscardCard={actions.discardCard}
          onClose={() => setPileOpen(false)}
        />
      )}
      {sideBoardOpen && setup.nemesis.sideBoard && token && (
        <SideBoardSheet
          board={setup.nemesis.sideBoard}
          token={token}
          lastAction={lastAction}
          onChangeTokens={actions.changeNemesisTokens}
          onResolve={actions.resolveSideBoard}
          onClose={() => setSideBoardOpen(false)}
        />
      )}
      {sidePileOpen && battle.sidePile && (
        <SidePileSheet
          pile={battle.sidePile}
          mages={mages}
          lastAction={lastAction}
          onGain={actions.gainSideCard}
          onSufferEmpty={actions.sufferEmptySidePile}
          onClose={() => setSidePileOpen(false)}
        />
      )}
      {inMarketSheet && !extraPileOpen && (
        <MarketSheet
          piles={countedPiles(setup, battle)}
          extraPile={extraPile}
          onOpenExtraPile={extraPileActions.onOpenExtraPile}
          onOpenFilling={openFilling}
          onChangeMarketPile={actions.changeMarketPile}
          onClose={() => setMarketOpen(false)}
        />
      )}
      {gaining && !wide && !extraPileOpen && (
        <GainSheet
          {...gaining}
          {...gainActions}
          piles={countedPiles(setup, battle)}
          extraPile={extraPile}
          onOpenExtraPile={extraPileActions.onOpenExtraPile}
          onClose={() => setGainer(null)}
        />
      )}
      {filling && extraPile && !wide && !extraPileOpen && (
        <FillSheet
          {...extraPileActions}
          lastFill={filling.lastFill}
          piles={countedPiles(setup, battle)}
          extraPile={extraPile}
          settingUp={currentTurn(battle.turnOrder) === null}
          onClose={closeFilling}
        />
      )}
      {extraPileOpen && extraPile && (
        <ExtraPileSheet
          pile={extraPile}
          onRemove={actions.removeExtraPileCard}
          onClose={() => setExtraPileOpen(false)}
        />
      )}
      {openCard && (
        <NemesisCardSheet
          seen={openCard}
          onChange={(counter, change) => actions.changeCard(openCard.index, counter, change)}
          onDiscard={
            battle.nemesisCards?.turn ? undefined : () => actions.discardCard(openCard.index)
          }
          onClose={() => setOpenCardId(null)}
        />
      )}
      {openMage && !decksRevealed && (
        <MageCardsSheet
          seated={openMage}
          mages={mages}
          sidePile={battle.sidePile}
          firstCardId={openCards?.cardId}
          onMoveMageCard={actions.moveMageCard}
          onDestroyMageCard={actions.destroyMageCard}
          onLookAtDeck={(seat, count) => actions.lookAtDecks([seat], count)}
          onRevealDecks={revealDecks}
          onDrawMageCard={actions.drawMageCard}
          onRefillHand={actions.refillHand}
          onShuffleDeck={actions.shuffleMageDeck}
          onClose={() => setOpenCards(null)}
        />
      )}
      {decksRevealed && (
        <TopCardsSheet
          mages={mages}
          onMoveMageCard={actions.moveMageCard}
          onClose={() => setDecksRevealed(false)}
        />
      )}
      {nemesisOpen && (
        <NemesisBoardSheet
          nemesis={setup.nemesis}
          mode={setup.choices.difficultyMode}
          onClose={() => setNemesisOpen(false)}
        />
      )}
      {openPower && <PowerSheet mage={openPower} onClose={() => setOpenPowerSeat(null)} />}
    </div>
  );
}
