import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithDependencies } from '../../../test/renderApp';
import { NemesisCardText } from './NemesisCardText';

const lines = () => screen.getAllByRole('paragraph').map((line) => line.textContent);

describe('NemesisCardText', () => {
  it.each([{ justRevealed: true }, { justRevealed: false }])(
    'puts the "Immediately" effect of a power first (just revealed: $justRevealed)',
    ({ justRevealed }) => {
      const text = 'Husks have 2 life.\n{immediately} Unleash.\n{power} Swarm.';
      renderWithDependencies(
        <NemesisCardText text={text} type="power" tokens={2} justRevealed={justRevealed} />,
      );
      expect(lines()).toEqual(['Immediately: Unleash.', 'Husks have 2 life.', 'Power 2: Swarm.']);
      expect(screen.queryAllByText('Resolved')).toHaveLength(justRevealed ? 0 : 1);
    },
  );

  it.each([{ justRevealed: true }, { justRevealed: false }])(
    'does the same for a minion (just revealed: $justRevealed)',
    ({ justRevealed }) => {
      const text = '**Persistent:** Swarm.\n{immediately} Unleash.';
      renderWithDependencies(
        <NemesisCardText text={text} type="minion" tokens={0} justRevealed={justRevealed} />,
      );
      expect(lines()).toEqual(['Immediately: Unleash.', 'Persistent: Swarm.']);
      expect(screen.queryAllByText('Resolved')).toHaveLength(justRevealed ? 0 : 1);
    },
  );

  it('resolves nothing on a card without an "Immediately" effect', () => {
    renderWithDependencies(
      <NemesisCardText text="Unleash." type="attack" tokens={0} justRevealed={false} />,
    );
    expect(lines()).toEqual(['Unleash.']);
    expect(screen.queryByText('Resolved')).not.toBeInTheDocument();
  });
});
