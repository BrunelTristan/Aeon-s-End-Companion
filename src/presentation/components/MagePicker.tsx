import { useMemo, useState } from 'react';
import type { Mage } from '@domain/catalog/Mage';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { DiceIcon } from './icons';
import { matchesSearch } from './search';
import { SearchField } from './SearchField';
import { Sheet } from './Sheet';

interface MagePickerProps {
  seat: number;
  mages: readonly Mage[];
  /** The mage choice of every player taking part; null is random. */
  mageIds: readonly (string | null)[];
  onPick: (mageId: string | null) => void;
  onClose: () => void;
}

/** Random, or one mage of the collection for this player. One tap picks and closes. */
export function MagePicker({ seat, mages, mageIds, onPick, onClose }: MagePickerProps) {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const [query, setQuery] = useState('');
  const sorted = useMemo(
    () =>
      [...mages].sort(
        (a, b) =>
          name(a.name).localeCompare(name(b.name)) ||
          boxName(a.expansionId).localeCompare(boxName(b.expansionId)),
      ),
    [mages, name, boxName],
  );
  const shown = sorted.filter((mage) =>
    matchesSearch(query, name(mage.name), boxName(mage.expansionId)),
  );
  const current = mageIds[seat] ?? null;

  return (
    <Sheet title={format(t.prepare.chooseMage, { n: seat + 1 })} onClose={onClose}>
      <div className="space-y-4">
        <button
          type="button"
          aria-pressed={current === null}
          onClick={() => onPick(null)}
          className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-dashed border-violet-500 bg-violet-950/50 px-3 font-semibold text-violet-100 aria-pressed:bg-violet-800"
        >
          <DiceIcon />
          {t.prepare.randomMage}
        </button>
        <SearchField label={t.prepare.searchMage} value={query} onChange={setQuery} />
        {shown.length === 0 ? (
          <p className="text-sm text-slate-400">{t.common.noMatch}</p>
        ) : (
          <ul className="space-y-2 wide:grid wide:grid-cols-2 wide:gap-2 wide:space-y-0">
            {shown.map((mage) => {
              const takenBy = mageIds.findIndex((id, index) => id === mage.id && index !== seat);
              return (
                <li key={mage.id}>
                  <button
                    type="button"
                    aria-pressed={mage.id === current}
                    onClick={() => onPick(mage.id)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-left aria-pressed:border-violet-400 aria-pressed:bg-violet-950 wide:h-full"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-slate-100">{name(mage.name)}</span>{' '}
                      <span className="block text-xs text-slate-400">
                        {boxName(mage.expansionId)}
                      </span>
                    </span>{' '}
                    {takenBy >= 0 && (
                      <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                        {format(t.prepare.takenBy, { n: takenBy + 1 })}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
