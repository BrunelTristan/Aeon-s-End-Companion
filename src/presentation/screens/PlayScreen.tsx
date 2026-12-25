import { useEffect, useState } from 'react';
import { currentTurn } from '@domain/turn-order/TurnOrder';
import { PhoneTable } from '@presentation/components/play/PhoneTable';
import { QuitSheet } from '@presentation/components/play/QuitSheet';
import { turnMessage } from '@presentation/components/play/tableProps';
import { WideTable } from '@presentation/components/play/WideTable';
import { useMessages } from '@presentation/i18n/useMessages';
import { openOverlayEntry } from '@presentation/navigation/overlayHistory';
import { goBackTo } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';
import { useBattleActions } from '@presentation/state/useBattleActions';
import { useWideScreen } from '@presentation/state/useWideScreen';

/** The game being played: turn order and life totals. The back button asks before leaving it. */
export function PlayScreen() {
  const t = useMessages();
  const wide = useWideScreen();
  const actions = useBattleActions();
  const setup = useGameStore((state) => state.setup);
  const battle = useGameStore((state) => state.battle);
  const [quitting, setQuitting] = useState(false);
  const started = setup !== null && battle !== null;

  // Also what leaves the screen after "Quit": the game is then over.
  useEffect(() => {
    if (!started) goBackTo('prepare');
  }, [started]);

  // While the game is on, "back" leads to the question instead of the previous screen.
  useEffect(
    () => (started && !quitting ? openOverlayEntry(() => setQuitting(true)) : undefined),
    [started, quitting],
  );

  if (!started) return null;

  const Table = wide ? WideTable : PhoneTable;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">{t.play.title}</h1>
      <p role="status" className="sr-only">
        {turnMessage(currentTurn(battle.turnOrder), t)}
      </p>
      <Table
        setup={setup}
        battle={battle}
        onDrawTurn={actions.drawTurn}
        onChangeLife={actions.changeLife}
        onQuit={() => setQuitting(true)}
      />
      {quitting && <QuitSheet onQuit={actions.quit} onClose={() => setQuitting(false)} />}
    </div>
  );
}
