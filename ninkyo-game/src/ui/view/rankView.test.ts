import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { rankChangeText, rankText, tierStartText } from './rankView';

describe('rank words', () => {
  it('title, top bar and End screen', () => {
    expect(rankText(3, data)).toBe('Rival rank 3 of 6');
    expect(rankChangeText({ from: 2, to: 3 })).toBe('Rival rank: 2 → 3');
    expect(rankChangeText({ from: 3, to: 2 })).toBe('Rival rank: 3 → 2');
    expect(rankChangeText({ from: 6, to: 6 })).toBe('Rival rank: 6 (no change)');
    expect(tierStartText(4, data)).toEqual({
      amounts: 'The first mover starts with ¥10,200, the other family with ¥12,000.',
      fairness: 'Going first costs ¥1,800 to keep the game fair.',
    });
  });
});
