import { useState } from 'react';
import { Collection } from '@domain/collection/Collection';
import { CollectionEditor } from '@presentation/components/CollectionEditor';
import { Screen } from '@presentation/components/Screen';
import { useDependencies } from '@presentation/dependencies/DependenciesContext';
import { format } from '@presentation/i18n/format';
import { useMessages } from '@presentation/i18n/useMessages';
import { useAppDataStore, useCatalog } from '@presentation/state/appDataStore';

/** Asked once, on first launch: which boxes the player owns. */
export function FirstLaunchScreen() {
  const t = useMessages();
  const catalog = useCatalog();
  const { saveCollection } = useDependencies();
  const setCollection = useAppDataStore((state) => state.setCollection);
  const [draft, setDraft] = useState(Collection.empty());

  const confirm = async () => {
    await saveCollection.execute(draft);
    setCollection(draft);
  };

  return (
    <Screen
      title={t.collection.firstLaunchTitle}
      action={
        <button
          type="button"
          disabled={draft.size === 0}
          onClick={() => void confirm()}
          className="min-h-12 w-full rounded-2xl bg-violet-600 text-base font-bold text-white disabled:bg-slate-800 disabled:text-slate-400 wide:min-h-11 wide:px-6"
        >
          {draft.size === 1
            ? t.collection.continueOne
            : format(t.collection.continueMany, { count: draft.size })}
        </button>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-300">{t.collection.firstLaunchHint}</p>
        <CollectionEditor
          expansions={catalog.expansions}
          collection={draft}
          onChange={setDraft}
          headingLevel={2}
        />
      </div>
    </Screen>
  );
}
