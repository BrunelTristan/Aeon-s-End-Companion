import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { hrefFor, navigate, routeFromHash, useRoute } from './router';

describe('router', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('reads routes from the hash, with Prepare as the default', () => {
    expect(routeFromHash('')).toBe('prepare');
    expect(routeFromHash('#/')).toBe('prepare');
    expect(routeFromHash('#/game')).toBe('game');
    expect(routeFromHash('#/settings')).toBe('settings');
    expect(routeFromHash('#/unknown')).toBe('prepare');
    expect(hrefFor('settings')).toBe('#/settings');
  });

  it('updates the current route on navigation', () => {
    const { result } = renderHook(() => useRoute());
    expect(result.current).toBe('prepare');
    act(() => navigate('game'));
    expect(result.current).toBe('game');
    act(() => navigate('settings', { replace: true }));
    expect(result.current).toBe('settings');
  });
});
