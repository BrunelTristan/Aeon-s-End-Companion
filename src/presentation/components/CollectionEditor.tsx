import type { Expansion } from '@domain/catalog/Expansion';
import { Collection } from '@domain/collection/Collection';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useLocalize } from '@presentation/state/useLocalize';
import { BoxIcon } from './icons';

interface CollectionEditorProps {
  expansions: readonly Expansion[];
  collection: Collection;
  onChange: (collection: Collection) => void;
  /** Level of the wave titles: one below the title they sit under. */
  headingLevel: 2 | 3;
}

/** Owned boxes, grouped by wave: one tap per box, or one tap for a whole wave. */
export function CollectionEditor({
  expansions,
  collection,
  onChange,
  headingLevel,
}: CollectionEditorProps) {
  const WaveHeading = `h${headingLevel}` as const;
  const t = useMessages();
  const name = useLocalize();
  const waves = [...new Set(expansions.map(({ wave }) => wave))];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Collection.of(expansions.map(({ id }) => id)))}
          className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-200"
        >
          {t.collection.selectAll}
        </button>
        <button
          type="button"
          onClick={() => onChange(Collection.empty())}
          className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-200"
        >
          {t.collection.clear}
        </button>
        <span className="ml-auto flex items-center gap-1 text-xs text-slate-400">
          <BoxIcon width={14} height={14} />
          {t.collection.standalone}
        </span>
      </div>

      {collection.size === 0 ? (
        <p role="status" className="rounded-xl bg-amber-950/60 p-3 text-sm text-amber-200">
          {t.collection.empty}
        </p>
      ) : (
        !collection.hasStandalone(expansions) && (
          <p role="status" className="rounded-xl bg-amber-950/60 p-3 text-sm text-amber-200">
            {t.collection.noStandalone}
          </p>
        )
      )}

      <div className="space-y-4 wide:grid wide:grid-cols-2 wide:space-y-0 wide:gap-x-10 wide:gap-y-5 xl:wide:grid-cols-3">
        {waves.map((wave) => {
          const boxes = expansions.filter((expansion) => expansion.wave === wave);
          const owned = boxes.filter(({ id }) => collection.has(id)).length;
          const ownership = collection.waveOwnership(expansions, wave);
          return (
            <section key={wave} className="space-y-2">
              <WaveHeading>
                <button
                  type="button"
                  aria-pressed={ownership === 'all' ? true : ownership === 'some' ? 'mixed' : false}
                  aria-label={format(t.collection.waveToggle, { wave })}
                  onClick={() =>
                    onChange(
                      ownership === 'all'
                        ? collection.removeWave(expansions, wave)
                        : collection.addWave(expansions, wave),
                    )
                  }
                  className="flex min-h-11 w-full items-center justify-between rounded-lg pr-1 text-left"
                >
                  <span className="text-sm font-bold tracking-wide text-slate-400 uppercase">
                    {format(t.collection.wave, { wave })}
                  </span>
                  <span
                    className={`text-sm font-semibold ${owned > 0 ? 'text-violet-300' : 'text-slate-400'}`}
                  >
                    {format(t.collection.waveCount, { owned, total: boxes.length })}
                  </span>
                </button>
              </WaveHeading>
              <div className="flex flex-wrap gap-2">
                {boxes.map((expansion) => (
                  <button
                    key={expansion.id}
                    type="button"
                    aria-pressed={collection.has(expansion.id)}
                    aria-label={
                      expansion.kind === 'standalone'
                        ? format(t.collection.standaloneLabel, { name: name(expansion.name) })
                        : undefined
                    }
                    onClick={() =>
                      onChange(
                        collection.has(expansion.id)
                          ? collection.remove(expansion.id)
                          : collection.add(expansion.id),
                      )
                    }
                    className="flex min-h-11 items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-300 aria-pressed:border-violet-400 aria-pressed:bg-violet-800 aria-pressed:text-white"
                  >
                    {expansion.kind === 'standalone' && <BoxIcon width={14} height={14} />}
                    {name(expansion.name)}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
