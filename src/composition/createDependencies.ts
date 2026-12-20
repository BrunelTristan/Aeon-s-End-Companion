import type { AppDependencies } from '@application/AppDependencies';
import { CryptoRandomSource } from '@infrastructure/random/CryptoRandomSource';

/** Composition root: the only place that picks concrete adapters for the application's ports. */
export function createDependencies(): AppDependencies {
  return {
    random: new CryptoRandomSource(),
  };
}
