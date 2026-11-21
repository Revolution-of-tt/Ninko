import { afterEach, describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { loadRank, resetRank, saveRank } from './rankStorage';

const g = globalThis as unknown as { window?: unknown };

function fakeStorage(): Map<string, string> {
  const m = new Map<string, string>();
  g.window = {
    localStorage: {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    },
  };
  return m;
}

afterEach(() => {
  delete g.window;
});

describe('rank storage', () => {
  it('starts at the start tier, keeps what was saved, resets', () => {
    const m = fakeStorage();
    expect(loadRank(data)).toBe(1);
    saveRank(4, data);
    expect(loadRank(data)).toBe(4);
    saveRank(9, data);
    expect(m.get('ninkyo.rivalRank')).toBe('6');
    m.set('ninkyo.rivalRank', 'banana');
    expect(loadRank(data)).toBe(1);
    saveRank(3, data);
    expect(resetRank(data)).toBe(1);
    expect(loadRank(data)).toBe(1);
  });

  it('falls back to the start tier when storage fails', () => {
    g.window = {
      localStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('blocked');
        },
        removeItem: () => {
          throw new Error('blocked');
        },
      },
    };
    expect(loadRank(data)).toBe(1);
    expect(() => saveRank(3, data)).not.toThrow();
    expect(resetRank(data)).toBe(1);
  });
});
