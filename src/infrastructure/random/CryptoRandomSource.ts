import type { RandomSource } from '@domain/shared/RandomSource';

/** Uniform randomness from the Web Crypto API. */
export class CryptoRandomSource implements RandomSource {
  private readonly buffer = new Uint32Array(1);

  next(): number {
    crypto.getRandomValues(this.buffer);
    return (this.buffer[0] ?? 0) / 2 ** 32;
  }
}
