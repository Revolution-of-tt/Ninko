import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { clampTier, nextRank, tierCount } from './rank';

describe('rival rank', () => {
  it('win +1, loss −1, draw no change, kept inside 1–6', () => {
    expect(tierCount(data)).toBe(6);
    expect(nextRank(2, 'win', data)).toBe(3);
    expect(nextRank(2, 'lose', data)).toBe(1);
    expect(nextRank(2, 'draw', data)).toBe(2);
    expect(nextRank(6, 'win', data)).toBe(6);
    expect(nextRank(1, 'lose', data)).toBe(1);
  });

  it('cleans up anything stored', () => {
    expect(clampTier(9, data)).toBe(6);
    expect(clampTier(0, data)).toBe(1);
    expect(clampTier(2.6, data)).toBe(3);
    expect(clampTier(NaN, data)).toBe(data.rivalTiers.rank.startTier);
  });
});
