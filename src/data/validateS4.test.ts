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

describe('rivalTiers habit keys (S4b)', () => {
  it('names an unknown key, a bad value and an unsupported patience', () => {
    const d = copy();
    d.rivalTiers.tiers[3].eco.reserveMod = 'safe';
    d.rivalTiers.tiers[3].eco.fees = 'X';
    d.rivalTiers.tiers[4].eco.patience = 2;
    d.rivalTiers.tiers[4].fight.chestRadio = 0.5;
    d.rivalTiers.tiers[5].eco.posture.behind.fight.weakAt = 'many';
    const p = validateGameData(d);
    expect(p).toContain('rivalTiers.tiers[3].eco.reserveMod: unknown key');
    expect(p).toContain('rivalTiers.tiers[3].eco.fees: value "X" isn\'t allowed');
    expect(p).toContain('rivalTiers.tiers[4].eco.patience: value 2 isn\'t allowed');
    expect(p).toContain('rivalTiers.tiers[4].fight.chestRadio: unknown key');
    expect(p).toContain('rivalTiers.tiers[5].eco.posture.behind.fight.weakAt: value "many" isn\'t allowed');
  });

  it('first mover cash must not be more than start cash', () => {
    const d = copy();
    d.rivalTiers.tiers[0].firstMoverStartCash = 12500;
    expect(validateGameData(d)).toContain('rivalTiers.tiers[0].firstMoverStartCash: should be at most start.cash (12000)');
  });
});
