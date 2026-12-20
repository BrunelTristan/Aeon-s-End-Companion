import type { ReactNode } from 'react';
import type { AppDependencies } from '@application/AppDependencies';
import { DependenciesContext } from './DependenciesContext';

interface DependenciesProviderProps {
  dependencies: AppDependencies;
  children: ReactNode;
}

export function DependenciesProvider({ dependencies, children }: DependenciesProviderProps) {
  return <DependenciesContext value={dependencies}>{children}</DependenciesContext>;
}
