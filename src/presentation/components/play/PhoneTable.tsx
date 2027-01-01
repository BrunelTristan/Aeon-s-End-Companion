import { useState } from 'react';
import { awaitsFirstCards } from '@domain/battle/ExtraPile';
import { awaitsPlayer, currentTurn, playingSeat } from '@domain/turn-order/TurnOrder';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { AppMenu } from '../AppMenu';
import { DifficultyModeBadge } from '../DifficultyModeBadge';
import { NemesisNameButton } from '../NemesisNameButton';
import { GraveholdTile } from './GraveholdTile';
import { CounterBox } from './CounterBox';
import { DiscardPileButton } from './DiscardPileButton';
import { ExtraPileButton } from './ExtraPileButton';
import { MarketStrip } from './MarketStrip';
import { NemesisDeckBar } from './NemesisDeckBar';
import { NemesisTokenBox } from './NemesisTokenBox';
import { NemesisTokenButton } from './NemesisTokenButton';
import { PhoneMage } from './PhoneMage';
import { PhoneNemesisCards } from './PhoneNemesisCards';
import { SidePileButton } from './SidePileButton';
import { countedPiles, seatedMages, turnMessage, type TableProps } from './tableProps';
import { TurnButton } from './TurnButton';
import { TurnOrderZone } from './TurnOrderZone';
import { UndoButton } from './UndoButton';
import { useNemesisToken } from './useNemesisToken';
import { useShownSideDeck } from './useShownSideDeck';
import { useShownSidePile } from './useShownSidePile';

interface NemesisPanelProps extends Pick<
  TableProps,
  | 'setup'
  | 'battle'
  | 'onChangeLife'
  | 'onChangeNemesisTokens'
  | 'onOpenSideBoard'
  | 'onLoseSideCardTokens'
  | 'onOpenSidePile'
  | 'onSufferEmptySidePile'
  | 'onOpenFilling'
  | 'onChangeCard'
  | 'onOpenCard'
  | 'onOpenPile'
  | 'onOpenNemesis'
  | 'onDiscardTop'
  | 'onReturnCard'
> {
  /** A mage is open: the nemesis stays small, even during its turn. */
  reduced: boolean;
  /** Gives the room back to the nemesis during its turn. */
  onExpand: () => void;
}

/**
 * The nemesis. Only the highlight tells that it is its turn while a mage is open. It only takes the
 * room of the table for its cards: it stays small when the players use their own.
 */
function NemesisPanel({
  setup: { nemesis, choices },
  battle,
  reduced,
  onExpand,
  onChangeLife,
  onChangeNemesisTokens,
  onOpenSideBoard,
  onLoseSideCardTokens,
  onOpenSidePile,
  onSufferEmptySidePile,
  onOpenFilling,
  onChangeCard,
  onOpenCard,
  onOpenPile,
  onOpenNemesis,
  onDiscardTop,
  onReturnCard,
}: NemesisPanelProps) {
  const { nemesisLife: life, nemesisCards, turnOrder, extraPile } = battle;
  const token = useNemesisToken(nemesis, battle);
  const sideDeck = useShownSideDeck(nemesis, battle);
  const sidePile = useShownSidePile(battle);
  const besideLife = token !== null || sidePile !== null || extraPile !== null;
  const [changingTokens, setChangingTokens] = useState(false);
  const playing = currentTurn(turnOrder)?.kind === 'nemesis';
  const open = playing && !reduced;
  const large = open && nemesisCards !== null;
  const t = useMessages();
  const name = useLocalize()(nemesis.name);
  const turnLabel = open && (
    <p aria-hidden="true" className="text-[13px] font-semibold text-rose-300">
      {t.play.nemesisTurn}
    </p>
  );
  // A reminder before the first turn and during those of the nemesis: the other turns need the room.
  const reminds = open || (currentTurn(turnOrder) === null && !awaitsFirstCards(extraPile));
  const ownDeck = !nemesisCards && reminds && (
    <p className="text-xs text-rose-200">{t.play.physicalDeck}</p>
  );
  return (
    <section
      aria-label={t.prepare.nemesis}
      className={`flex shrink-0 flex-col gap-2 rounded-xl bg-[#200618] px-3 ${playing ? 'border-2 border-rose-400' : 'border border-rose-900'} ${large ? 'grow justify-start py-3' : 'min-h-18 justify-center py-2'}`}
    >
      {!large && turnLabel}
      <div className="flex items-center gap-2">
        <div className="relative flex min-h-11 min-w-0 flex-1 flex-col justify-center">
          {large && turnLabel}
          <h2
            className={`leading-tight font-bold wrap-break-word hyphens-auto text-rose-100 [hyphenate-limit-chars:10] ${large && !besideLife ? 'text-2xl' : 'text-[17px]'}`}
          >
            {playing && reduced ? (
              <button
                type="button"
                aria-expanded={false}
                onClick={onExpand}
                className="min-h-11 w-full text-left after:absolute after:inset-0"
              >
                {name}
              </button>
            ) : (
              <NemesisNameButton nemesis={nemesis} onOpen={onOpenNemesis} />
            )}
          </h2>
          {/* An open mage needs the room. */}
          {!reduced && <DifficultyModeBadge mode={choices.difficultyMode} />}
        </div>
        {token && (
          <NemesisTokenButton
            token={token}
            {...(nemesis.sideBoard
              ? { onClick: onOpenSideBoard }
              : {
                  open: changingTokens,
                  onClick: () => setChangingTokens(!changingTokens),
                })}
          />
        )}
        {sidePile && (
          <SidePileButton
            pile={sidePile}
            onOpenSidePile={onOpenSidePile}
            onSufferEmptySidePile={onSufferEmptySidePile}
            className="h-13 min-w-13.5"
          />
        )}
        {extraPile && (
          <ExtraPileButton pile={extraPile} onFill={onOpenFilling} className="h-13 min-w-13.5" />
        )}
        {life === null ? (
          <span className="shrink-0 text-sm font-semibold text-rose-200">
            {t.game.specialHealth}
          </span>
        ) : (
          <CounterBox
            look="nemesis"
            name={name}
            value={life}
            onChange={(change) => onChangeLife({ kind: 'nemesis' }, change)}
            className="h-13 w-33 shrink-0"
            numberSize="text-[34px]"
          />
        )}
      </div>
      {ownDeck}
      {token && changingTokens ? (
        <div className="flex items-center justify-between gap-2.5">
          <NemesisTokenBox
            token={token}
            onChange={onChangeNemesisTokens}
            className="h-11.5 w-49 shrink-0"
            numberSize="text-[26px]"
          />
        </div>
      ) : (
        nemesisCards && (
          <div className="flex items-center gap-2.5">
            <NemesisDeckBar play={nemesisCards} className="min-w-0 flex-1" />
            <DiscardPileButton count={nemesisCards.discarded.length} onOpen={onOpenPile} />
          </div>
        )
      )}
      {nemesisCards && (
        <PhoneNemesisCards
          play={nemesisCards}
          sideDeck={sideDeck}
          extraPile={extraPile}
          onOpenFilling={onOpenFilling}
          onLoseSideCardTokens={onLoseSideCardTokens}
          reduced={reduced}
          onChangeCard={onChangeCard}
          onOpenCard={onOpenCard}
          onDiscardTop={onDiscardTop}
          onReturnCard={onReturnCard}
        />
      )}
    </section>
  );
}

/**
 * The table on a phone: whoever plays gets the room, the others keep one line each. The mages
 * always stay in seat order. The players can open another mage instead, until they go on with the
 * turn. After a wild card, the first mage they open is the one who plays.
 */
export function PhoneTable({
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
  onOpenFilling,
  onChangeCard,
  onChangeCharges,
  onActivatePower,
  onChangeBreach,
  onPrepSpell,
  onCastSpell,
  onRevealDecks,
  onOpenCard,
  onOpenPile,
  onDiscardTop,
  onReturnCard,
  onOpenNemesis,
  onOpenPower,
  onOpenMageCards,
  gaining,
  onToggleGaining,
  onOpenMarket,
  lastAction,
  onUndo,
}: TableProps) {
  const t = useMessages();
  const { turnOrder, extraPile } = battle;
  const mages = seatedMages(setup, battle);
  const turnSeat = playingSeat(turnOrder);
  const choosing = awaitsPlayer(turnOrder);
  const filling = awaitsFirstCards(extraPile);
  const [openedSeat, setOpenedSeat] = useState<number | null>(null);

  const openSeat = openedSeat ?? turnSeat;

  /** Whoever plays gets the room back, so that nobody misses the next turn or nemesis card. */
  const goOn = (action: () => void) => () => {
    setOpenedSeat(null);
    action();
  };

  const toggle = (seat: number) => {
    if (choosing) onChoosePlayer(seat);
    else setOpenedSeat(seat === openSeat || seat === turnSeat ? null : seat);
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 pt-2.5">
        <div className="flex h-12 shrink-0 gap-1.5">
          <GraveholdTile
            life={battle.graveholdLife}
            onChange={(change) => onChangeLife({ kind: 'gravehold' }, change)}
            className="w-23 rounded-xl"
          />
          <MarketStrip
            piles={countedPiles(setup, battle)}
            extraPile={battle.extraPile}
            onOpen={onOpenMarket}
          />
          <div className="flex items-center">
            <UndoButton lastAction={lastAction} onUndo={onUndo} />
            <AppMenu />
          </div>
        </div>
        <main className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-2.5">
          <NemesisPanel
            setup={setup}
            battle={battle}
            reduced={openedSeat !== null}
            onExpand={() => setOpenedSeat(null)}
            onChangeLife={onChangeLife}
            onChangeNemesisTokens={onChangeNemesisTokens}
            onOpenSideBoard={onOpenSideBoard}
            onLoseSideCardTokens={onLoseSideCardTokens}
            onOpenSidePile={onOpenSidePile}
            onSufferEmptySidePile={onSufferEmptySidePile}
            onOpenFilling={onOpenFilling}
            onChangeCard={onChangeCard}
            onOpenCard={onOpenCard}
            onOpenPile={onOpenPile}
            onOpenNemesis={onOpenNemesis}
            onDiscardTop={onDiscardTop}
            onReturnCard={onReturnCard}
          />
          {(currentTurn(turnOrder) === null || choosing) && (
            <div
              className={`flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-violet-400/60 px-3 py-1 text-center leading-tight font-semibold text-balance text-violet-200 ${openSeat === null ? `min-h-20 grow ${filling ? '' : 'text-lg'}` : 'min-h-11'}`}
            >
              <p aria-hidden="true">{turnMessage(battle, t)}</p>
              {extraPile && filling && (
                <button
                  type="button"
                  onClick={onOpenFilling}
                  className="min-h-11 rounded-xl bg-rose-800 px-5 text-base font-bold text-white hover:bg-rose-700"
                >
                  {t.extraPile[extraPile.rule.type].fillCards}
                </button>
              )}
            </div>
          )}
          <ul
            aria-label={t.prepare.mages}
            className={`flex flex-col gap-2 ${openSeat === null ? 'shrink-0' : 'flex-1'}`}
          >
            {mages.map((seated) => {
              const { seat } = seated;
              return (
                <PhoneMage
                  key={seat}
                  seated={seated}
                  playing={seat === turnSeat}
                  open={seat === openSeat}
                  onToggle={() => toggle(seat)}
                  onChangeLife={(change) => onChangeLife({ kind: 'mage', seat }, change)}
                  onChangeCharges={onChangeCharges}
                  onActivatePower={onActivatePower}
                  onChangeBreach={onChangeBreach}
                  onPrepSpell={onPrepSpell}
                  onCastSpell={onCastSpell}
                  onRevealDecks={onRevealDecks}
                  onOpenPower={() => onOpenPower(seat)}
                  onOpenCards={(cardId) => onOpenMageCards(seat, cardId)}
                  gaining={seat === gaining?.seat}
                  onToggleGaining={() => onToggleGaining(seat)}
                />
              );
            })}
          </ul>
        </main>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 border-t border-slate-800 bg-[#0b1223] px-3 py-2">
        <TurnOrderZone turnOrder={turnOrder} onOpen={onOpenTurnOrder} />
        <TurnButton battle={battle} onDrawTurn={goOn(onDrawTurn)} onNextCard={goOn(onNextCard)} />
      </div>
    </>
  );
}
