// Seeded random generator (mulberry32). The only source of randomness in the engine.
// Same seed → same sequence of numbers → same game.

export interface Rng {
  /** A number from 0 (included) to 1 (not included). */
  next(): number;
  /** A whole number from 0 to maxExclusive − 1. */
  int(maxExclusive: number): number;
  /** A shuffled copy of the list (the original is not changed). */
  shuffle<T>(items: readonly T[]): T[];
  /** The generator's current position, so it can be stored and resumed later. */
  getState(): number;
}

export function createRng(seed: number): Rng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (maxExclusive: number): number => Math.floor(next() * maxExclusive);

  const shuffle = <T>(items: readonly T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  return { next, int, shuffle, getState: () => state };
}
