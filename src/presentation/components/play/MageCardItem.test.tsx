import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PlayerCard } from '@domain/catalog/PlayerCard';
import { renderWithDependencies } from '../../../test/renderApp';
import { MageCardItem } from './MageCardItem';

const renderCard = (card: Pick<PlayerCard, 'type' | 'cost'>) =>
  renderWithDependencies(
    <ul>
      <MageCardItem
        card={{ id: 'card', name: { en: 'Burning Opal' }, text: { en: 'Gain 3 Æ.' }, ...card }}
        lead={null}
        open={false}
        onToggle={() => undefined}
        actions={null}
      />
    </ul>,
  );

describe('MageCardItem', () => {
  it('shows the cost in the circle of the market, without the symbol of aether', () => {
    renderCard({ type: 'gem', cost: 5 });
    expect(screen.getByRole('img', { name: 'Costs 5 aether' })).toHaveTextContent(/^5$/);
    expect(screen.getByRole('button', { name: 'Burning Opal Gem Costs 5 aether' })).toBeVisible();
    expect(screen.queryByText(/Æ/)).not.toBeInTheDocument();
  });

  it('shows the cost of a starting card, which is 0', () => {
    renderCard({ type: 'gem', cost: 0 });
    expect(screen.getByRole('img', { name: 'Costs 0 aether' })).toHaveTextContent(/^0$/);
  });
});
