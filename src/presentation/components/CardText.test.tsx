import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePreferencesStore } from '@presentation/state/preferencesStore';
import { renderWithDependencies } from '../../test/renderApp';
import { CardText } from './CardText';

describe('CardText', () => {
  it('draws the aether symbol as a labelled icon', () => {
    renderWithDependencies(<CardText text="Gain 2 Æ." />);
    expect(screen.getByRole('img', { name: 'aether' })).toBeInTheDocument();
    expect(screen.getByRole('paragraph')).toHaveTextContent('Gain 2 .');
    expect(screen.queryByText(/Æ/)).not.toBeInTheDocument();
  });

  it('names the aether icon in French', () => {
    renderWithDependencies(<CardText text="Gagnez 2 Æ." />);
    act(() => {
      usePreferencesStore.setState({ locale: 'fr' });
    });
    expect(screen.getByRole('img', { name: 'éther' })).toBeInTheDocument();
  });
});
