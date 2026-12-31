import { MARKET_PRESETS } from '@domain/market/marketPresets';
import { officialSetupLabel, presetLabel, presetSummary } from '@presentation/i18n/labels';
import { useMessages } from '@presentation/i18n/useMessages';
import { Sheet } from './Sheet';

interface PresetPickerProps {
  presetId: string;
  onPick: (presetId: string) => void;
  onClose: () => void;
}

/** The random market or one of the named markets, official or not. One tap picks and closes. */
export function PresetPicker({ presetId, onPick, onClose }: PresetPickerProps) {
  const t = useMessages();
  return (
    <Sheet title={t.prepare.choosePreset} onClose={onClose}>
      <ul className="space-y-2 wide:grid wide:grid-cols-2 wide:gap-2 wide:space-y-0">
        {MARKET_PRESETS.map((preset) => (
          <li key={preset.id}>
            <button
              type="button"
              aria-pressed={preset.id === presetId}
              onClick={() => onPick(preset.id)}
              className="min-h-12 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-left aria-pressed:border-violet-400 aria-pressed:bg-violet-950 wide:h-full"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold text-slate-100">{presetLabel(preset, t)}</span>{' '}
                <span className="text-xs text-slate-300">{officialSetupLabel(preset, t)}</span>
              </span>{' '}
              <span className="block text-xs text-slate-400">{presetSummary(preset, t)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
