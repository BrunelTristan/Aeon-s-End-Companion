import { describe, expect, it } from 'vitest';
import { z } from './zod';

describe('zod', () => {
  it('never evaluates code, so that it respects the Content Security Policy', () => {
    expect(z.config().jitless).toBe(true);
  });
});
