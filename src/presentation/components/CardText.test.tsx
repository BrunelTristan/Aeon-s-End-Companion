import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { loadMessages } from '@presentation/i18n/messagesStore';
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

  it('keeps the amount, the symbol and the punctuation on one line', () => {
    renderWithDependencies(<CardText text="It costs 3 Æ instead of 12 Æ." />);
    const [first, second] = screen.getAllByRole('img', { name: 'aether' });
    expect(first?.parentElement).toHaveClass('whitespace-nowrap');
    expect(first?.parentElement).toHaveTextContent('3');
    expect(second?.parentElement?.textContent).toBe('12 .');
  });

  it('names the aether icon in French', async () => {
    await loadMessages('fr');
    renderWithDependencies(<CardText text="Gagnez 2 Æ." />);
    act(() => {
      usePreferencesStore.setState({ locale: 'fr' });
    });
    expect(screen.getByRole('img', { name: 'éther' })).toBeInTheDocument();
  });
});
