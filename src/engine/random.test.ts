import { describe, expect, it } from 'vitest';
import { createRng } from './random';

const take = (seed: number, n: number) => {
  const rng = createRng(seed);
  return Array.from({ length: n }, () => rng.next());
};

describe('seeded random generator', () => {
  it('gives the same numbers for the same seed', () => {
    expect(take(42, 50)).toEqual(take(42, 50));
  });

  it('gives different numbers for different seeds', () => {
    expect(take(1, 10)).not.toEqual(take(2, 10));
  });

  it('stays between 0 and 1, and int stays in range', () => {
    const rng = createRng(7);
    for (let i = 0; i < 10000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      const n = rng.int(6);
      expect(Number.isInteger(n) && n >= 0 && n < 6).toBe(true);
    }
  });

  it('shuffle keeps every item and leaves the original alone', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = createRng(3).shuffle(items);
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('can resume from a stored position', () => {
    const a = createRng(99);
    a.next();
    a.next();
    const b = createRng(a.getState());
    expect(b.next()).toBe(a.next());
  });
});
