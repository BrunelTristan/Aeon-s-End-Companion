import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Collection } from '@domain/collection/Collection';
import { EXPANSIONS } from '../../test/catalogFixtures';
import { renderWithDependencies } from '../../test/renderApp';
import { CollectionEditor } from './CollectionEditor';

function Harness({ initial }: { initial: Collection }) {
  const [collection, setCollection] = useState(initial);
  return (
    <CollectionEditor
      headingLevel={2}
      expansions={EXPANSIONS}
      collection={collection}
      onChange={setCollection}
    />
  );
}

describe('CollectionEditor', () => {
  it('toggles single boxes and whole waves', async () => {
    renderWithDependencies(<Harness initial={Collection.empty()} />);
    await userEvent.click(screen.getByRole('button', { name: 'the-depths' }));
    expect(screen.getByRole('button', { name: 'the-depths' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Wave 1: all boxes' })).toHaveAttribute(
      'aria-pressed',
      'mixed',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Wave 1: all boxes' }));
    expect(screen.getByRole('button', { name: 'aeons-end, standalone' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Wave 1: all boxes' })).toHaveTextContent('3 / 3');

    await userEvent.click(screen.getByRole('button', { name: 'Wave 1: all boxes' }));
    expect(screen.getByRole('button', { name: 'Wave 1: all boxes' })).toHaveTextContent('0 / 3');
  });

  it('warns without blocking when no standalone box is selected', async () => {
    renderWithDependencies(<Harness initial={Collection.of(['the-void'])} />);
    expect(screen.getByRole('status')).toHaveTextContent('No standalone box selected');
    await userEvent.click(screen.getByRole('button', { name: 'war-eternal, standalone' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('selects every box, or none', async () => {
    renderWithDependencies(<Harness initial={Collection.empty()} />);
    expect(screen.getByRole('status')).toHaveTextContent('Select at least one box.');
    await userEvent.click(screen.getByRole('button', { name: 'Select all' }));
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(EXPANSIONS.length + 2);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0);
  });
});
