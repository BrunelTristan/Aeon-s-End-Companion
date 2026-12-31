import { useState, type ReactNode } from 'react';
import { CARD_TYPES } from '@domain/catalog/SupplyCard';
import type { Market } from '@domain/market/MarketSolver';
import { MARKET_PRESETS } from '@domain/market/marketPresets';
import { officialSetupLabel, presetLabel, presetSummary } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import type { OwnedReadyMadeMarket } from '@presentation/state/useReadyMadeMarkets';
import { CARD_STYLES } from './cardStyles';
import { Segmented } from './Segmented';
import { Sheet } from './Sheet';

interface PresetPickerProps {
  presetId: string;
  /** Without any, there is only the list of the drawn markets. */
  readyMade: readonly OwnedReadyMadeMarket[];
  onPick: (presetId: string) => void;
  onClose: () => void;
}

type Tab = 'drawn' | 'readyMade';

/**
 * The markets to draw, official or not, and the ready-made ones of the owned boxes. It opens on the
 * tab of the current market. One tap picks and closes.
 */
export function PresetPicker({ presetId, readyMade, onPick, onClose }: PresetPickerProps) {
  const t = useMessages();
  const [tab, setTab] = useState<Tab>(
    readyMade.some(({ market }) => market.id === presetId) ? 'readyMade' : 'drawn',
  );
  const option = (id: string, children: ReactNode) => (
    <li key={id}>
      <button
        type="button"
        aria-pressed={id === presetId}
        onClick={() => onPick(id)}
        className="min-h-12 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-left aria-pressed:border-violet-400 aria-pressed:bg-violet-950 wide:h-full"
      >
        {children}
      </button>
    </li>
  );
  return (
    <Sheet title={t.prepare.choosePreset} onClose={onClose}>
      {readyMade.length > 0 && (
        <div className="sticky top-0 bg-slate-900 pb-3">
          <Segmented
            label={t.prepare.choosePreset}
            options={[
              { value: 'drawn', label: t.presets.tabs.drawn },
              { value: 'readyMade', label: t.presets.tabs.readyMade },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
      )}
      {/* As high as the window allows on a phone, so that the tabs stay under the thumb. */}
      <ul
        className={`space-y-2 wide:grid wide:min-h-0 wide:grid-cols-2 wide:gap-2 wide:space-y-0 ${readyMade.length > 0 ? 'min-h-[calc(85dvh-9rem)]' : ''}`}
      >
        {tab === 'readyMade'
          ? readyMade.map(({ market, piles, label }) =>
              option(
                market.id,
                <>
                  <span className="block font-semibold text-slate-100">{label}</span>{' '}
                  <CardNames piles={piles} />
                </>,
              ),
            )
          : MARKET_PRESETS.map((preset) =>
              option(
                preset.id,
                <>
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold text-slate-100">{presetLabel(preset, t)}</span>{' '}
                    <span className="text-xs text-slate-300">{officialSetupLabel(preset, t)}</span>
                  </span>{' '}
                  <span className="block text-xs text-slate-400">{presetSummary(preset, t)}</span>
                </>,
              ),
            )}
      </ul>
    </Sheet>
  );
}

/** One line of names per card type, in the colour of the type. */
function CardNames({ piles }: { piles: Market }) {
  const name = useLocalize();
  return CARD_TYPES.map((type) => (
    <span key={type} className={`block text-xs ${CARD_STYLES[type].accent}`}>
      {piles
        .filter(({ card }) => card.type === type)
        .map(({ card }) => name(card.name))
        .join(', ')}{' '}
    </span>
  ));
}
