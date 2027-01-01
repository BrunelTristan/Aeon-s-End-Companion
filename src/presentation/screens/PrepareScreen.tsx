import { useEffect, useState } from 'react';
import { DIFFICULTY_MODES } from '@domain/catalog/DifficultyMode';
import { findPreset } from '@domain/market/marketPresets';
import {
  activeMageChoices,
  PLAYER_COUNTS,
  withDifficulty,
  withDifficultyMode,
  withMage,
  withNemesis,
  withPlayerCount,
  withPreset,
} from '@domain/setup/SetupChoices';
import { FailureAlert } from '@presentation/components/FailureAlert';
import { ChevronDownIcon, DiceIcon } from '@presentation/components/icons';
import { MAGE_COLUMNS } from '@presentation/components/mageColumns';
import { MagePicker } from '@presentation/components/MagePicker';
import { MarketSlotGrid } from '@presentation/components/MarketGrid';
import { NemesisPicker } from '@presentation/components/NemesisPicker';
import { PresetPicker } from '@presentation/components/PresetPicker';
import { ReadyMadeMarketCards } from '@presentation/components/ReadyMadeMarketCards';
import { Screen, Section } from '@presentation/components/Screen';
import { Segmented } from '@presentation/components/Segmented';
import { AppMenu } from '@presentation/components/AppMenu';
import { format } from '@presentation/i18n/format';
import { difficultyLabel, presetLabel } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';
import { useGameStore } from '@presentation/state/gameStore';
import { useGameActions } from '@presentation/state/useGameActions';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { useOwnedContent } from '@presentation/state/useOwnedContent';
import { useReadyMadeMarkets } from '@presentation/state/useReadyMadeMarkets';

type Picker = { kind: 'nemesis' } | { kind: 'mage'; seat: number } | { kind: 'preset' };

/**
 * The choices for the next game, prefilled with those of the last one. One tap on Draw gives a game;
 * every choice is one or two taps away.
 */
export function PrepareScreen() {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const owned = useOwnedContent();
  const readyMadeMarkets = useReadyMadeMarkets();
  const actions = useGameActions();
  const choices = useGameStore((state) => state.choices);
  const failure = useGameStore((state) => state.failure);
  const busy = useGameStore((state) => state.busy);
  const [picker, setPicker] = useState<Picker | null>(null);

  useEffect(() => {
    if (!choices) void actions.loadChoices();
  }, [choices, actions]);

  if (!choices) {
    return (
      <Screen title={t.prepare.title} corner={<AppMenu />}>
        {null}
      </Screen>
    );
  }

  const readyMade = readyMadeMarkets.find(({ market }) => market.id === choices.presetId);
  const preset = findPreset(choices.presetId);
  const marketLabel = format(t.prepare.marketPreset, {
    name: readyMade?.label ?? presetLabel(preset, t),
  });
  const nemesis = owned.nemeses.find(({ id }) => id === choices.nemesisId);
  const mageChoices = activeMageChoices(choices);
  const close = () => setPicker(null);

  return (
    <Screen
      title={t.prepare.title}
      corner={<AppMenu />}
      alert={<FailureAlert failure={failure} />}
      action={
        <button
          type="button"
          disabled={busy}
          onClick={() => void actions.draw(choices)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 text-base font-bold text-white disabled:opacity-60 wide:min-h-11 wide:px-6"
        >
          <DiceIcon />
          {t.prepare.draw}
        </button>
      }
    >
      <div className="space-y-5">
        <div className="space-y-5 wide:grid wide:grid-cols-2 wide:gap-3 wide:space-y-0">
          <Section title={t.prepare.players}>
            <Segmented
              label={t.prepare.players}
              options={PLAYER_COUNTS.map((count) => ({ value: count, label: String(count) }))}
              value={choices.playerCount}
              onChange={(count) =>
                actions.updateChoices((current) => withPlayerCount(current, count))
              }
            />
          </Section>

          <Section title={t.prepare.nemesis}>
            <button
              type="button"
              onClick={() => setPicker({ kind: 'nemesis' })}
              className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-rose-900 bg-rose-950/40 px-3 py-2 text-left"
            >
              <span className="min-w-0">
                <span className="block font-bold text-rose-100">
                  {nemesis ? name(nemesis.name) : t.prepare.randomNemesis}
                </span>{' '}
                <span className="block text-xs text-slate-300">
                  {nemesis
                    ? `${boxName(nemesis.expansionId)} · ${format(t.difficulty.value, { value: nemesis.difficulty })}`
                    : format(t.difficulty.filter, {
                        range: difficultyLabel(choices.difficulty, t),
                      })}
                </span>
              </span>
              <ChevronDownIcon className="shrink-0 text-rose-200" />
            </button>
            <Segmented
              label={t.difficultyMode.label}
              options={DIFFICULTY_MODES.map((mode) => ({
                value: mode,
                label: t.difficultyMode[mode],
                hint: t.difficultyMode.hints[mode],
              }))}
              value={choices.difficultyMode}
              onChange={(mode) =>
                actions.updateChoices((current) => withDifficultyMode(current, mode))
              }
            />
          </Section>
        </div>

        <Section title={t.prepare.mages}>
          <ul className={`grid grid-cols-2 gap-2 wide:gap-3 ${MAGE_COLUMNS[choices.playerCount]}`}>
            {mageChoices.map((mageId, seat) => {
              const mage = owned.mages.find(({ id }) => id === mageId);
              return (
                <li key={seat}>
                  <button
                    type="button"
                    onClick={() => setPicker({ kind: 'mage', seat })}
                    className="flex min-h-14 w-full flex-col justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-left"
                  >
                    <span className="text-xs text-slate-400">
                      {format(t.prepare.player, { n: seat + 1 })}
                    </span>{' '}
                    <span className="truncate font-semibold text-slate-100">
                      {mage ? name(mage.name) : t.prepare.randomMage}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section
          title={t.prepare.market}
          aside={
            <button
              type="button"
              aria-label={marketLabel}
              onClick={() => setPicker({ kind: 'preset' })}
              className="flex min-h-11 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-left text-sm text-slate-200"
            >
              {/* The name of a ready-made market can already have a colon, after its box. */}
              {readyMade?.label ?? marketLabel}
              <ChevronDownIcon width={16} height={16} className="shrink-0" />
            </button>
          }
        >
          {readyMade ? (
            <ReadyMadeMarketCards piles={readyMade.piles} />
          ) : (
            <MarketSlotGrid slots={preset.slots} />
          )}
        </Section>
      </div>

      {picker?.kind === 'nemesis' && (
        <NemesisPicker
          nemeses={owned.nemeses}
          nemesisId={choices.nemesisId}
          difficulty={choices.difficulty}
          onPick={(id) => {
            actions.updateChoices((current) => withNemesis(current, id));
            close();
          }}
          onRandom={(difficulty) => {
            actions.updateChoices((current) => withDifficulty(current, difficulty));
            close();
          }}
          onClose={close}
        />
      )}
      {picker?.kind === 'mage' && (
        <MagePicker
          seat={picker.seat}
          mages={owned.mages}
          mageIds={mageChoices}
          onPick={(id) => {
            actions.updateChoices((current) => withMage(current, picker.seat, id));
            close();
          }}
          onClose={close}
        />
      )}
      {picker?.kind === 'preset' && (
        <PresetPicker
          presetId={readyMade?.market.id ?? preset.id}
          readyMade={readyMadeMarkets}
          onPick={(id) => {
            actions.updateChoices((current) => withPreset(current, id));
            close();
          }}
          onClose={close}
        />
      )}
    </Screen>
  );
}
