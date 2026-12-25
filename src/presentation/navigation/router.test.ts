import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { goBack, navigate, routeFromHash, useRoute } from './router';

describe('router', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('reads routes from the hash, with Prepare as the default', () => {
    expect(routeFromHash('')).toBe('prepare');
    expect(routeFromHash('#/')).toBe('prepare');
    expect(routeFromHash('#/game')).toBe('game');
    expect(routeFromHash('#/play')).toBe('play');
    expect(routeFromHash('#/settings')).toBe('settings');
    expect(routeFromHash('#/unknown')).toBe('prepare');
  });

  it('updates the current route on navigation', () => {
    const { result } = renderHook(() => useRoute());
    expect(result.current).toBe('prepare');
    act(() => navigate('game'));
    expect(result.current).toBe('game');
    act(() => navigate('settings', { replace: true }));
    expect(result.current).toBe('settings');
  });

  it('closes a screen back to the one that opened it, without adding a step', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('game'));
    act(() => navigate('settings'));
    act(() => goBack());
    await waitFor(() => expect(result.current).toBe('game'));
    act(() => window.history.back());
    await waitFor(() => expect(result.current).toBe('prepare'));
  });

  it('closes a screen that replaced another one to the screen below both', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('game'));
    act(() => navigate('play', { replace: true }));
    const steps = window.history.length;
    act(() => goBack());
    await waitFor(() => expect(result.current).toBe('prepare'));
    expect(window.history.length).toBe(steps);
  });

  it('closes a screen opened by its address to Prepare', () => {
    window.history.replaceState(null, '', '/#/settings');
    const { result } = renderHook(() => useRoute());
    act(() => goBack());
    expect(result.current).toBe('prepare');
  });
});
