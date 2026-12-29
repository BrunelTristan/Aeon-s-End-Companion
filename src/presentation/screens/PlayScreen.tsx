import { useEffect, useState } from 'react';
import { MarketSheet } from '@presentation/components/play/MarketSheet';
import { NemesisCardSheet } from '@presentation/components/play/NemesisCardSheet';
import { NemesisPileSheet } from '@presentation/components/play/NemesisPileSheet';
import { PhoneTable } from '@presentation/components/play/PhoneTable';
import { PowerSheet } from '@presentation/components/play/PowerSheet';
import { QuitSheet } from '@presentation/components/play/QuitSheet';
import { countedPiles, turnMessage } from '@presentation/components/play/tableProps';
import { TurnOrderSheet } from '@presentation/components/play/TurnOrderSheet';
import { useCardsInPlay } from '@presentation/components/play/useCardsInPlay';
import { useFindNemesisCard } from '@presentation/components/play/useFindNemesisCard';
import { WideTable } from '@presentation/components/play/WideTable';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { openOverlayEntry } from '@presentation/navigation/overlayHistory';
import { goBackTo } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';
import { useBattleActions } from '@presentation/state/useBattleActions';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';

/** The game being played: turn order, nemesis cards, life totals, charges, breaches and market. The back button asks before leaving it. */
export function PlayScreen() {
  const t = useMessages();
  const wide = useWideScreen();
  const actions = useBattleActions();
  const setup = useGameStore((state) => state.setup);
  const battle = useGameStore((state) => state.battle);
  const [quitting, setQuitting] = useState(false);
  const [turnOrderOpen, setTurnOrderOpen] = useState(false);
  const [pileOpen, setPileOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [marketCard, setMarketCard] = useState<number | null>(null);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [openPowerSeat, setOpenPowerSeat] = useState<number | null>(null);
  const sideCard = battle?.sideDeck?.current ?? null;
  const cards = useCardsInPlay(battle?.nemesisCards ?? null, sideCard);
  const findCard = useFindNemesisCard();
  const localize = useLocalize();
  const openCard = cards.find(({ card }) => card.id === openCardId);
  // A wide screen already shows the text of every power.
  const openPower = wide || openPowerSeat === null ? undefined : setup?.mages[openPowerSeat];
  // A phone opens the whole market; a wide screen already shows it, and opens one card.
  const inMarketSheet = marketOpen && !wide;
  const openMarketCard = wide ? marketCard : null;
  // Only one overlay at a time can answer the back button.
  const inSheet =
    quitting ||
    turnOrderOpen ||
    pileOpen ||
    inMarketSheet ||
    openMarketCard !== null ||
    openCard !== undefined ||
    openPower !== undefined;
  const started = setup !== null && battle !== null;

  // Also what leaves the screen after "Quit": the game is then over.
  useEffect(() => {
    if (!started) goBackTo('prepare');
  }, [started]);

  // While the game is on, "back" leads to the question instead of the previous screen.
  useEffect(
    () => (started && !inSheet ? openOverlayEntry(() => setQuitting(true)) : undefined),
    [started, inSheet],
  );

  if (!started) return null;

  const turn = turnMessage(battle.turnOrder, t);
  const resolving = sideCard
    ? findCard(sideCard.cardId)
    : cards.find(({ status }) => status === 'current')?.card;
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
        onDrawTurn={actions.drawTurn}
        onChoosePlayer={actions.choosePlayer}
        onNextCard={actions.nextCard}
        onChangeLife={actions.changeLife}
        onChangeNemesisTokens={actions.changeNemesisTokens}
        onLoseSideCardTokens={actions.loseSideCardTokens}
        onChangeCharges={actions.changeCharges}
        onActivatePower={actions.activatePower}
        onChangeBreach={actions.changeBreach}
        onChangeCard={actions.changeCard}
        onDiscardCard={actions.discardCard}
        onOpenCard={setOpenCardId}
        onOpenPile={() => setPileOpen(true)}
        onDiscardTop={actions.discardTopCard}
        onReturnCard={actions.returnCard}
        onOpenPower={setOpenPowerSeat}
        onChangeMarketPile={actions.changeMarketPile}
        onOpenMarket={() => setMarketOpen(true)}
        openMarketCard={openMarketCard}
        onOpenMarketCard={setMarketCard}
        onQuit={() => setQuitting(true)}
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
          onClose={() => setPileOpen(false)}
        />
      )}
      {inMarketSheet && (
        <MarketSheet
          piles={countedPiles(setup, battle)}
          onChangeMarketPile={actions.changeMarketPile}
          onClose={() => setMarketOpen(false)}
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
      {openPower && <PowerSheet mage={openPower} onClose={() => setOpenPowerSeat(null)} />}
      {quitting && <QuitSheet onQuit={actions.quit} onClose={() => setQuitting(false)} />}
    </div>
  );
}
