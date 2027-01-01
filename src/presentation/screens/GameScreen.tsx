import { useEffect, useState } from 'react';
import { CardSheet } from '@presentation/components/CardSheet';
import { DifficultyModeBadge } from '@presentation/components/DifficultyModeBadge';
import { FailureAlert } from '@presentation/components/FailureAlert';
import { GameTable } from '@presentation/components/GameTable';
import { HeaderButton } from '@presentation/components/HeaderButton';
import { ChevronLeftIcon, DiceIcon } from '@presentation/components/icons';
import { MageSheet } from '@presentation/components/MageSheet';
import { MarketCardGrid } from '@presentation/components/MarketGrid';
import { NemesisBoardSheet } from '@presentation/components/NemesisBoardSheet';
import { NemesisNameButton } from '@presentation/components/NemesisNameButton';
import { RedrawControl } from '@presentation/components/RedrawControl';
import { Screen, Section } from '@presentation/components/Screen';
import { AppMenu } from '@presentation/components/AppMenu';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { goBackTo, navigate } from '@presentation/navigation/router';
import { useBattleActions } from '@presentation/state/useBattleActions';
import { useGameStore } from '@presentation/state/gameStore';
import { useGameActions } from '@presentation/state/useGameActions';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { useWideScreen } from '@presentation/state/useWideScreen';

type Opened =
  { kind: 'nemesis' } | { kind: 'card'; index: number } | { kind: 'mage'; seat: number };

/** The drawn game, ready to lay out on the table. Anything drawn at random can be drawn again. */
export function GameScreen() {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const wide = useWideScreen();
  const actions = useGameActions();
  const { start } = useBattleActions();
  const setup = useGameStore((state) => state.setup);
  const choices = useGameStore((state) => state.choices);
  const failure = useGameStore((state) => state.failure);
  const busy = useGameStore((state) => state.busy);
  const [opened, setOpened] = useState<Opened | null>(null);

  useEffect(() => {
    if (!setup) navigate('prepare', { replace: true });
  }, [setup]);

  if (!setup) return null;

  const { nemesis, mages, market } = setup;
  const close = () => {
    actions.clearFailure();
    setOpened(null);
  };
  const openedPile = opened?.kind === 'card' ? market[opened.index] : undefined;
  const openedMage = opened?.kind === 'mage' ? mages[opened.seat] : undefined;

  return (
    <Screen
      title={t.game.title}
      leading={
        <HeaderButton
          label={t.game.backToChoices}
          side="left"
          onClick={() => {
            actions.clearFailure();
            goBackTo('prepare');
          }}
        >
          <ChevronLeftIcon />
        </HeaderButton>
      }
      corner={<AppMenu />}
      alert={!opened && <FailureAlert failure={failure} />}
      action={
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={t.game.drawAgain}
            title={t.game.drawAgain}
            disabled={busy}
            onClick={() => void actions.draw(choices ?? setup.choices)}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-100 disabled:opacity-60 wide:min-h-11 wide:min-w-11"
          >
            <DiceIcon />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void start()}
            className="min-h-12 flex-1 rounded-2xl bg-violet-600 text-base font-bold text-white disabled:opacity-60 wide:min-h-11 wide:px-6"
          >
            {t.game.start}
          </button>
        </div>
      }
    >
      {wide ? (
        <GameTable
          setup={setup}
          busy={busy}
          onOpenNemesis={() => setOpened({ kind: 'nemesis' })}
          onRedrawNemesis={() => void actions.redrawNemesis()}
          onRedrawMage={(seat) => void actions.redrawMage(seat)}
          onRedrawPile={(index) => void actions.redrawPile(index)}
          onBan={(index) => void actions.banCard(index)}
        />
      ) : (
        <div className="space-y-5">
          <Section
            title={t.prepare.nemesis}
            aside={<DifficultyModeBadge mode={setup.choices.difficultyMode} />}
          >
            <div className="flex items-center gap-2 rounded-xl border border-rose-900 bg-rose-950/40 py-1.5 pr-1.5 pl-3">
              <div className="relative min-w-0 flex-1">
                <p className="text-lg font-bold text-rose-100">
                  <NemesisNameButton
                    nemesis={nemesis}
                    onOpen={() => setOpened({ kind: 'nemesis' })}
                  />
                </p>
                <p className="text-xs text-slate-300">
                  {boxName(nemesis.expansionId)} ·{' '}
                  {format(t.difficulty.value, { value: nemesis.difficulty })} ·{' '}
                  {nemesis.health === undefined
                    ? t.game.specialHealth
                    : format(t.game.health, { health: nemesis.health })}
                </p>
              </div>
              <RedrawControl
                chosen={setup.choices.nemesisId !== null}
                label={t.game.redrawNemesis}
                busy={busy}
                onRedraw={() => void actions.redrawNemesis()}
              />
            </div>
          </Section>

          <Section title={t.prepare.mages}>
            <ul className="grid grid-cols-2 gap-2">
              {mages.map((mage, seat) => (
                <li
                  key={seat}
                  className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 p-1"
                >
                  <button
                    type="button"
                    onClick={() => setOpened({ kind: 'mage', seat })}
                    className="flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-lg px-2 text-left"
                  >
                    <span className="text-xs text-slate-400">
                      {format(t.prepare.player, { n: seat + 1 })}
                    </span>{' '}
                    <span className="truncate font-semibold text-slate-100">{name(mage.name)}</span>{' '}
                    <span className="truncate text-xs text-slate-400">
                      {boxName(mage.expansionId)}
                    </span>
                  </button>
                  <RedrawControl
                    chosen={setup.choices.mageIds[seat] !== null}
                    label={format(t.game.redrawMage, { n: seat + 1 })}
                    busy={busy}
                    onRedraw={() => void actions.redrawMage(seat)}
                  />
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t.prepare.market}>
            <MarketCardGrid
              market={market}
              onOpen={(index) => setOpened({ kind: 'card', index })}
            />
          </Section>
        </div>
      )}

      {opened?.kind === 'nemesis' && (
        <NemesisBoardSheet
          nemesis={nemesis}
          mode={setup.choices.difficultyMode}
          withSetup
          onClose={close}
        />
      )}
      {opened?.kind === 'card' && openedPile && (
        <CardSheet
          pile={openedPile}
          actions={{
            busy,
            alert: <FailureAlert failure={failure} />,
            onRedraw: () => void actions.redrawPile(opened.index),
            onBan: () => void actions.banCard(opened.index),
          }}
          onClose={close}
        />
      )}
      {openedMage && <MageSheet mage={openedMage} onClose={close} />}
    </Screen>
  );
}
