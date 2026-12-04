import { afterEach, describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { loadRank, loadRankWithUrl, resetRank, saveRank, tierFromUrl } from './rankStorage';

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

describe('?tier=N (hidden playtest switch)', () => {
  it('reads a whole tier 1..6 and ignores anything else', () => {
    expect(tierFromUrl('?tier=6', data)).toBe(6);
    expect(tierFromUrl('?seed=4&tier=1', data)).toBe(1);
    for (const bad of ['', '?seed=3', '?tier=0', '?tier=7', '?tier=2.5', '?tier=abc', '?tier=', '?tier=-1']) {
      expect(tierFromUrl(bad, data)).toBeNull();
    }
  });

  it('sets the stored rank, which stays after the address no longer has it', () => {
    const m = fakeStorage();
    saveRank(2, data);
    expect(loadRankWithUrl('?tier=6', data)).toBe(6);
    expect(m.get('ninkyo.rivalRank')).toBe('6');
    expect(loadRankWithUrl('', data)).toBe(6);
    expect(loadRankWithUrl('?tier=9', data)).toBe(6); // ignored: keeps the stored rank
    expect(loadRank(data)).toBe(6);
  });
});
