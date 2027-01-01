import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Segmented } from './Segmented';

const HINT = 'Play with harder rules';

const show = () => {
  const onChange = vi.fn();
  render(
    <Segmented
      label="Mode"
      options={[
        { value: 'normal', label: 'Normal' },
        { value: 'expert', label: 'Expert', hint: HINT },
      ]}
      value="normal"
      onChange={onChange}
    />,
  );
  return onChange;
};

describe('Segmented', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const touch = (name: string, ms: number, during?: () => void) => {
    const button = screen.getByRole('button', { name });
    fireEvent.pointerDown(button, { pointerType: 'touch' });
    act(() => {
      vi.advanceTimersByTime(ms);
    });
    during?.();
    fireEvent.pointerUp(button, { pointerType: 'touch' });
    fireEvent.click(button);
  };

  it('shows the hint of an option while it is held, without choosing it', () => {
    const onChange = show();
    touch('Expert', 500, () => expect(screen.getByText(HINT)).toHaveClass('block'));
    expect(screen.getByText(HINT)).toHaveClass('hidden');
    expect(onChange).not.toHaveBeenCalled();
    touch('Expert', 100);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('expert');
  });

  it('chooses an option without a hint, however long it is held', () => {
    const onChange = show();
    touch('Normal', 500);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('normal');
  });
});
