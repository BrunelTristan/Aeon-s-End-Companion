import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

const show = () => {
  const onClick = vi.fn();
  render(<IconButton tooltip="Move up" label="Move up: Nemesis" icon={null} onClick={onClick} />);
  return { onClick, button: screen.getByRole('button', { name: 'Move up: Nemesis' }) };
};
const tooltip = () => screen.getByText('Move up');

describe('IconButton', () => {
  it('does its action on a click', async () => {
    const { onClick, button } = show();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  describe('on a touch screen', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    const touch = (button: HTMLElement, ms: number) => {
      fireEvent.pointerDown(button, { pointerType: 'touch' });
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };
    const release = (button: HTMLElement) => {
      fireEvent.pointerUp(button, { pointerType: 'touch' });
      fireEvent.click(button);
    };

    it('shows its text while held, without doing the action', () => {
      const { onClick, button } = show();
      touch(button, 500);
      expect(tooltip()).toHaveClass('block');
      release(button);
      expect(tooltip()).toHaveClass('hidden');
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does its action on a short tap, also after it was held', () => {
      const { onClick, button } = show();
      touch(button, 500);
      release(button);
      touch(button, 100);
      release(button);
      expect(onClick).toHaveBeenCalledOnce();
    });
  });
});
