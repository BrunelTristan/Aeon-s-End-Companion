import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { goBackTo, navigate, useRoute } from '@presentation/navigation/router';
import { Sheet } from './Sheet';

function Page() {
  const [open, setOpen] = useState(false);
  const route = useRoute();
  return (
    <>
      <p>Route: {route}</p>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && (
        <Sheet title="Card" onClose={() => setOpen(false)}>
          Text
        </Sheet>
      )}
    </>
  );
}

const inOverlay = () => 'overlay' in ((window.history.state ?? {}) as object);
const openSheet = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Open' }));
  await waitFor(() => expect(inOverlay()).toBe(true));
};
const closed = () =>
  waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(inOverlay()).toBe(false);
  });

describe('Sheet and the back gesture', () => {
  beforeEach(() => {
    navigate('prepare');
    navigate('game');
  });

  it('closes on back and stays on the screen', async () => {
    render(<Page />);
    await openSheet();
    act(() => window.history.back());
    await closed();
    expect(screen.getByText('Route: game')).toBeInTheDocument();
  });

  it.each([
    ['the close button', () => userEvent.click(screen.getByRole('button', { name: 'Close' }))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])('leaves no extra back step when closed with %s', async (_, close) => {
    render(<Page />);
    await openSheet();
    await close();
    await closed();
    act(() => window.history.back());
    expect(await screen.findByText('Route: prepare')).toBeInTheDocument();
  });

  it('keeps a screen opened right after closing', async () => {
    const { unmount } = render(<Page />);
    await openSheet();
    unmount();
    navigate('settings');
    render(<Page />);
    expect(await screen.findByText('Route: settings')).toBeInTheDocument();
  });

  it('stays open when effects run twice, and still closes on back', async () => {
    render(<Page />, { wrapper: StrictMode });
    await openSheet();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => window.history.back());
    await closed();
    expect(screen.getByText('Route: game')).toBeInTheDocument();
  });

  it('goes back to the previous screen in one step after a reload with a sheet open', async () => {
    window.history.pushState({ ...(window.history.state as object), overlay: true }, '');
    render(<Page />);
    act(() => goBackTo('prepare'));
    expect(await screen.findByText('Route: prepare')).toBeInTheDocument();
  });
});
