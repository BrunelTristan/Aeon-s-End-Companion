import type { RandomSource } from '@domain/shared/RandomSource';

/**
 * Everything the presentation layer may obtain from the composition root.
 * Only ports (interfaces) and use cases belong here, never concrete adapters.
 * Add each new use case or port here, then provide it in src/composition/createDependencies.ts.
 */
export interface AppDependencies {
  readonly random: RandomSource;
}
