import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { drawGameSetup } from '@domain/setup/GameSetup';
import { DEFAULT_SETUP_CHOICES } from '@domain/setup/SetupChoices';
import { useGameStore } from '@presentation/state/gameStore';
import { constantRandom, testCatalog } from '../../test/catalogFixtures';
import { FailedScreen } from './FailedScreen';

const withGame = () => {
  const drawn = drawGameSetup(testCatalog(), DEFAULT_SETUP_CHOICES, constantRandom(0.5));
  if (!drawn.ok) throw new Error('Draw failed');
  useGameStore.getState().setSetup(drawn.value);
};

it('forgets the game from the main page too, then shows that page again', async () => {
  withGame();
  const onRetry = vi.fn();
  render(<FailedScreen route="home" onRetry={onRetry} />);
  await userEvent.click(screen.getByRole('button', { name: 'Forget this game' }));
  expect(useGameStore.getState().setup).toBeNull();
  expect(onRetry).toHaveBeenCalledOnce();
});

it('leaves the game alone on a screen that does not show it', async () => {
  withGame();
  window.history.replaceState(null, '', '/#/help');
  render(<FailedScreen route="help" onRetry={vi.fn()} />);
  expect(screen.queryByRole('button', { name: 'Forget this game' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Home' }));
  expect(window.location.hash).toBe('#/');
  expect(useGameStore.getState().setup).not.toBeNull();
});
