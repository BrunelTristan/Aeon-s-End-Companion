import { useEffect, useState } from 'react';
import { CardSheet } from '@presentation/components/CardSheet';
import { FailureAlert } from '@presentation/components/FailureAlert';
import { ChevronLeftIcon, DiceIcon, LockIcon } from '@presentation/components/icons';
import { MageSheet } from '@presentation/components/MageSheet';
import { MarketCardGrid } from '@presentation/components/MarketGrid';
import { Screen, Section } from '@presentation/components/Screen';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { goBackTo, navigate } from '@presentation/navigation/router';
import { useGameStore } from '@presentation/state/gameStore';
import { useGameActions } from '@presentation/state/useGameActions';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';

type Opened = { kind: 'card'; index: number } | { kind: 'mage'; seat: number };

function ChosenMark() {
  const t = useMessages();
  return (
    <span
      role="img"
      aria-label={t.game.chosen}
      className="flex min-h-11 min-w-11 items-center justify-center text-violet-300"
    >
      <LockIcon width={20} height={20} />
    </span>
  );
}

/** The drawn game, ready to lay out on the table. Anything drawn at random can be drawn again. */
export function GameScreen() {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const actions = useGameActions();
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
  const dieButton =
    'flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-200 disabled:opacity-60';

  return (
    <Screen
      title={t.game.title}
      leading={
        <button
          type="button"
          aria-label={t.game.backToChoices}
          onClick={() => {
            actions.clearFailure();
            goBackTo('prepare');
          }}
          className="-ml-3 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-300"
        >
          <ChevronLeftIcon />
        </button>
      }
      footer={
        <>
          {!opened && <FailureAlert failure={failure} />}
          <button
            type="button"
            disabled={busy}
            onClick={() => void actions.draw(choices ?? setup.choices)}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 text-base font-bold text-white disabled:opacity-60"
          >
            <DiceIcon />
            {t.game.drawAgain}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <Section title={t.prepare.nemesis}>
          <div className="flex items-center gap-2 rounded-xl border border-rose-900 bg-rose-950/40 py-1.5 pr-1.5 pl-3">
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold text-rose-100">{name(nemesis.name)}</p>
              <p className="text-xs text-slate-300">
                {boxName(nemesis.expansionId)} ·{' '}
                {format(t.difficulty.value, { value: nemesis.difficulty })} ·{' '}
                {format(t.game.health, { health: nemesis.health })}
              </p>
            </div>
            {setup.choices.nemesisId === null ? (
              <button
                type="button"
                aria-label={t.game.redrawNemesis}
                disabled={busy}
                onClick={() => void actions.redrawNemesis()}
                className={dieButton}
              >
                <DiceIcon />
              </button>
            ) : (
              <ChosenMark />
            )}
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
                {setup.choices.mageIds[seat] === null ? (
                  <button
                    type="button"
                    aria-label={format(t.game.redrawMage, { n: seat + 1 })}
                    disabled={busy}
                    onClick={() => void actions.redrawMage(seat)}
                    className={dieButton}
                  >
                    <DiceIcon />
                  </button>
                ) : (
                  <ChosenMark />
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t.prepare.market}>
          <MarketCardGrid market={market} onOpen={(index) => setOpened({ kind: 'card', index })} />
        </Section>
      </div>

      {opened?.kind === 'card' && openedPile && (
        <CardSheet
          pile={openedPile}
          busy={busy}
          alert={<FailureAlert failure={failure} />}
          onRedraw={() => void actions.redrawPile(opened.index)}
          onBan={() => void actions.banCard(opened.index)}
          onClose={close}
        />
      )}
      {openedMage && <MageSheet mage={openedMage} onClose={close} />}
    </Screen>
  );
}
