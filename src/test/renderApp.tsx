import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Collection } from '@domain/collection/Collection';
import { App } from '@presentation/App';
import { DependenciesProvider } from '@presentation/dependencies/DependenciesProvider';
import { navigate, type Route } from '@presentation/navigation/router';
import { usePreferencesStore, type Locale } from '@presentation/state/preferencesStore';
import { createTestDependencies } from './testDependencies';

type Options = Parameters<typeof createTestDependencies>[0] & {
  locale?: Locale;
  mageCards?: boolean;
  nemesisCards?: boolean;
};

/** Renders a component with real use cases over in-memory ports, in English with every option on unless told otherwise. */
export function renderWithDependencies(
  ui: ReactElement,
  { locale = 'en', mageCards = true, nemesisCards = true, ...options }: Options = {},
) {
  usePreferencesStore.setState({ locale, mageCards, nemesisCards });
  const test = createTestDependencies(options);
  render(<DependenciesProvider dependencies={test.dependencies}>{ui}</DependenciesProvider>);
  return test;
}

/**
 * Renders the whole app; by default the player already owns the core box. `at` opens a screen from
 * the main page; otherwise the address decides.
 */
export function renderApp({ at, ...options }: Options & { at?: Route } = {}) {
  if (at) navigate(at);
  return renderWithDependencies(<App />, {
    collection: Collection.of(['aeons-end']),
    ...options,
  });
}
