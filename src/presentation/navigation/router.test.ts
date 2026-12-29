import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { goBack, goBackTo, navigate, navigateAbove, routeFromHash, useRoute } from './router';

describe('router', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('reads routes from the hash, with the main page as the default', () => {
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#/')).toBe('home');
    expect(routeFromHash('#/prepare')).toBe('prepare');
    expect(routeFromHash('#/game')).toBe('game');
    expect(routeFromHash('#/play')).toBe('play');
    expect(routeFromHash('#/settings')).toBe('settings');
    expect(routeFromHash('#/unknown')).toBe('home');
  });

  it('updates the current route on navigation', () => {
    const { result } = renderHook(() => useRoute());
    expect(result.current).toBe('home');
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
    await waitFor(() => expect(result.current).toBe('home'));
  });

  it('closes a screen that replaced another one to the screen below both', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('game'));
    act(() => navigate('play', { replace: true }));
    const steps = window.history.length;
    act(() => goBack());
    await waitFor(() => expect(result.current).toBe('home'));
    expect(window.history.length).toBe(steps);
  });

  it('closes a screen opened by its address to the main page', () => {
    window.history.replaceState(null, '', '/#/settings');
    const { result } = renderHook(() => useRoute());
    act(() => goBack());
    expect(result.current).toBe('home');
  });

  it('returns to a screen further below in one step', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('prepare'));
    act(() => navigate('game'));
    act(() => navigate('settings'));
    act(() => goBackTo('prepare'));
    await waitFor(() => expect(result.current).toBe('prepare'));
    act(() => window.history.back());
    await waitFor(() => expect(result.current).toBe('home'));
  });

  it('opens a screen just above another one, without those opened in between', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('prepare'));
    act(() => navigate('game'));
    act(() => navigateAbove('home', 'play'));
    await waitFor(() => expect(result.current).toBe('play'));
    act(() => window.history.back());
    await waitFor(() => expect(result.current).toBe('home'));
  });

  it('leaves no step for a sheet that opened a screen', async () => {
    const { result } = renderHook(() => useRoute());
    act(() => navigate('game'));
    window.history.pushState({ ...(window.history.state as object), overlay: true }, '');
    act(() => navigate('help'));
    act(() => goBack());
    await waitFor(() => expect(result.current).toBe('game'));
    act(() => window.history.back());
    await waitFor(() => expect(result.current).toBe('home'));
  });
});
