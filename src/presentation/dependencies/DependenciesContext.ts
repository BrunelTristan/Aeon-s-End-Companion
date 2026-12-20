import { createContext, useContext } from 'react';
import type { AppDependencies } from '@application/AppDependencies';

export const DependenciesContext = createContext<AppDependencies | null>(null);

/** Gives components access to use cases and ports, provided by the composition root. */
export function useDependencies(): AppDependencies {
  const dependencies = useContext(DependenciesContext);
  if (!dependencies) throw new Error('useDependencies must be used inside <DependenciesProvider>');
  return dependencies;
}
