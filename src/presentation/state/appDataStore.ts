import { create } from 'zustand';
import type { Catalog } from '@domain/catalog/Catalog';
import type { Collection } from '@domain/collection/Collection';

interface AppData {
  status: 'loading' | 'ready' | 'error';
  catalog: Catalog | null;
  /** null once loaded means the app is opened for the first time. */
  collection: Collection | null;
}

interface AppDataState extends AppData {
  loaded: (catalog: Catalog, collection: Collection | null) => void;
  /** The same catalogue, with the texts of one more language. */
  translated: (catalog: Catalog) => void;
  failed: () => void;
  setCollection: (collection: Collection) => void;
}

export const INITIAL_APP_DATA: AppData = { status: 'loading', catalog: null, collection: null };

/** The catalogue and the collection, loaded once when the app starts. */
export const useAppDataStore = create<AppDataState>()((set) => ({
  ...INITIAL_APP_DATA,
  loaded: (catalog, collection) => set({ status: 'ready', catalog, collection }),
  translated: (catalog) => set({ catalog }),
  failed: () => set({ status: 'error' }),
  setCollection: (collection) => set({ collection }),
}));

/** The catalogue, for screens that only render once it is loaded. */
export function useCatalog(): Catalog {
  const catalog = useAppDataStore((state) => state.catalog);
  if (!catalog) throw new Error('useCatalog needs a loaded catalogue');
  return catalog;
}
