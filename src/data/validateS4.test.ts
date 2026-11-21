import { describe, expect, it } from 'vitest';
import rawGameData from '../../data/game-data.json';
import { gameData, validateGameData } from '.';

const copy = () => JSON.parse(JSON.stringify(rawGameData));

describe('v14 data: unlock and rivalTiers', () => {
  it('loads the v14 numbers', () => {
    expect(gameData.unlock.ent).toBe(4);
    expect(gameData.unlock.gam).toBe(6);
    expect(gameData.converting.demolishMonths).toBe(0);
    expect(gameData.turnOrder.firstMoverStartCash).toBe(10600);
    expect(gameData.rivalTiers.tiers.map((t) => t.tier)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(validateGameData(rawGameData)).toEqual([]);
  });

  it('counts a type not listed in unlock as month 1', () => {
    const d = copy();
    expect(d.unlock.bar).toBeUndefined();
    d.businesses.find((b: { id: string }) => b.id === 'bar').availableFromMonth = 2;
    expect(validateGameData(d)).toContain('businesses[bar].availableFromMonth (2) differs from unlock (1)');
  });

  it('reports a bad unlock month or type', () => {
    const d = copy();
    d.unlock.ent = 30;
    d.unlock.casino = 3;
    const p = validateGameData(d);
    expect(p.some((x) => x.startsWith('unlock.ent:'))).toBe(true);
    expect(p).toContain('unlock.casino: not a business type');
  });

  it('reports broken tiers and rank', () => {
    const d = copy();
    d.rivalTiers.tiers[2].tier = 7;
    delete d.rivalTiers.tiers[0].firstMoverStartCash;
    d.rivalTiers.rank.startTier = 9;
    const p = validateGameData(d);
    expect(p).toContain('rivalTiers.tiers[2].tier: should be 3, found 7');
    expect(p).toContain('rivalTiers.tiers[0].firstMoverStartCash: should be a positive number');
    expect(p).toContain('rivalTiers.rank.startTier: should be a tier from 1 to 6');
  });
});
