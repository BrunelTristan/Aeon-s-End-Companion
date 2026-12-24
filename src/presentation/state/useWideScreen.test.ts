import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { setWideScreen } from '../../test/wideScreen';
import css from '../styles/index.css?raw';
import { useWideScreen, WIDE_SCREEN_QUERY } from './useWideScreen';

describe('useWideScreen', () => {
  it('follows the size of the window', () => {
    const { result } = renderHook(() => useWideScreen());
    expect(result.current).toBe(false);
    act(() => setWideScreen(true));
    expect(result.current).toBe(true);
  });

  it('uses the same query as the wide: classes', () => {
    expect(css).toContain(`@custom-variant wide (@media ${WIDE_SCREEN_QUERY});`);
  });
});
