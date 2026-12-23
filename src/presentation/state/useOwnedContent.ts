import { useMemo } from 'react';
import { Collection } from '@domain/collection/Collection';
import { ownedContent, type OwnedContent } from '@domain/collection/OwnedContent';
import { useAppDataStore, useCatalog } from './appDataStore';

/** The mages, nemeses and cards of the boxes the player owns, for pickers. */
export function useOwnedContent(): OwnedContent {
  const catalog = useCatalog();
  const collection = useAppDataStore((state) => state.collection);
  return useMemo(
    () => ownedContent(catalog, collection ?? Collection.empty()),
    [catalog, collection],
  );
}
