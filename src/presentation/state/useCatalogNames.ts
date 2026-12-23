import { useCallback, useMemo } from 'react';
import { useCatalog } from './appDataStore';
import { useLocalize } from './useLocalize';

/** Returns a function giving the localized name of a box from its id. */
export function useExpansionName(): (expansionId: string) => string {
  const catalog = useCatalog();
  const localize = useLocalize();
  const byId = useMemo(
    () => new Map(catalog.expansions.map((expansion) => [expansion.id, expansion])),
    [catalog],
  );
  return useCallback(
    (expansionId: string) => {
      const expansion = byId.get(expansionId);
      return expansion ? localize(expansion.name) : expansionId;
    },
    [byId, localize],
  );
}
