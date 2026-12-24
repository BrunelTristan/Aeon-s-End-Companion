import { useMemo, useState } from 'react';
import type { Nemesis } from '@domain/catalog/Nemesis';
import { DIFFICULTY_FILTERS, type DifficultyFilterId } from '@domain/setup/difficulty';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useExpansionName } from '@presentation/state/useCatalogNames';
import { useLocalize } from '@presentation/state/useLocalize';
import { matchesSearch } from './search';
import { SearchField } from './SearchField';
import { Segmented } from './Segmented';
import { Sheet } from './Sheet';

interface NemesisPickerProps {
  nemeses: readonly Nemesis[];
  /** null when the nemesis is drawn at random. */
  nemesisId: string | null;
  difficulty: DifficultyFilterId;
  onPick: (nemesisId: string) => void;
  onRandom: (difficulty: DifficultyFilterId) => void;
  onClose: () => void;
}

/** Random within a difficulty, or one nemesis of the collection. One tap picks and closes. */
export function NemesisPicker({
  nemeses,
  nemesisId,
  difficulty,
  onPick,
  onRandom,
  onClose,
}: NemesisPickerProps) {
  const t = useMessages();
  const name = useLocalize();
  const boxName = useExpansionName();
  const [query, setQuery] = useState('');
  const sorted = useMemo(
    () =>
      [...nemeses].sort(
        (a, b) => a.difficulty - b.difficulty || name(a.name).localeCompare(name(b.name)),
      ),
    [nemeses, name],
  );
  const shown = sorted.filter((nemesis) =>
    matchesSearch(query, name(nemesis.name), nemesis.name.en),
  );

  return (
    <Sheet title={t.prepare.chooseNemesis} onClose={onClose}>
      <div className="space-y-4">
        <section className="space-y-2 rounded-xl border border-slate-700 p-3">
          <h3 className="font-semibold text-slate-100">{t.prepare.randomNemesis}</h3>
          <p className="text-sm text-slate-400">{t.prepare.randomWithin}</p>
          <Segmented
            label={t.difficulty.label}
            options={DIFFICULTY_FILTERS.map(({ id }) => ({ value: id, label: t.difficulty[id] }))}
            value={nemesisId === null ? difficulty : null}
            onChange={onRandom}
          />
        </section>
        <SearchField label={t.prepare.searchNemesis} value={query} onChange={setQuery} />
        {shown.length === 0 ? (
          <p className="text-sm text-slate-400">{t.common.noMatch}</p>
        ) : (
          <ul className="space-y-2 wide:grid wide:grid-cols-2 wide:gap-2 wide:space-y-0">
            {shown.map((nemesis) => (
              <li key={nemesis.id}>
                <button
                  type="button"
                  aria-pressed={nemesis.id === nemesisId}
                  onClick={() => onPick(nemesis.id)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-left aria-pressed:border-violet-400 aria-pressed:bg-violet-950 wide:h-full"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-slate-100">{name(nemesis.name)}</span>{' '}
                    <span className="block text-xs text-slate-400">
                      {boxName(nemesis.expansionId)}
                    </span>
                  </span>{' '}
                  <span className="shrink-0 text-xs font-semibold text-rose-300">
                    {format(t.difficulty.value, { value: nemesis.difficulty })}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
