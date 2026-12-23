import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Collection } from '@domain/collection/Collection';
import { App } from '@presentation/App';
import { DependenciesProvider } from '@presentation/dependencies/DependenciesProvider';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { createTestDependencies } from './testDependencies';

type Options = Parameters<typeof createTestDependencies>[0];

/** Renders a component with real use cases over in-memory ports, in English. */
export function renderWithDependencies(ui: ReactElement, options: Options = {}) {
  usePreferencesStore.setState({ locale: 'en' });
  const test = createTestDependencies(options);
  render(<DependenciesProvider dependencies={test.dependencies}>{ui}</DependenciesProvider>);
  return test;
}

/** Renders the whole app; by default the player already owns the core box. */
export function renderApp(options: Options = {}) {
  return renderWithDependencies(<App />, {
    collection: Collection.of(['aeons-end']),
    ...options,
  });
}
