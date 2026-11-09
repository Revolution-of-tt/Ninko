import { describe, expect, it } from 'vitest';
import rawGameData from '../../data/game-data.json';
import {
  BUSINESS_IDS,
  FEE_LEVEL_IDS,
  ZONE_CODES,
  gameData,
  getBusiness,
  getFeeLevel,
  getZone,
  loadGameData,
  findDataWarnings,
  validateGameData,
} from './index';
import type { BusinessId } from './index';

/** A fresh, editable copy of the real data file. */
const copy = () => structuredClone(rawGameData) as Record<string, any>;

describe('game data file', () => {
  it('loads with no problems', () => {
    expect(validateGameData(rawGameData)).toEqual([]);
    expect(gameData.version).toBe(rawGameData.version);
  });

  it('has 5 businesses, 3 fee levels and 10 zone types', () => {
    expect(gameData.businesses).toHaveLength(5);
    expect(gameData.protectionFees.levels).toHaveLength(3);
    expect(gameData.town.zones).toHaveLength(10);
  });

  it('has the expected ids and codes', () => {
    expect(gameData.businesses.map((b) => b.id).sort()).toEqual([...BUSINESS_IDS].sort());
    expect(gameData.protectionFees.levels.map((l) => l.id).sort()).toEqual([...FEE_LEVEL_IDS].sort());
    expect(gameData.town.zones.map((z) => z.code).sort()).toEqual([...ZONE_CODES].sort());
  });

  it('has zone counts that fill the whole town', () => {
    const total = gameData.town.zones.reduce((sum, z) => sum + z.countPerTown, 0);
    expect(total).toBe(gameData.town.width * gameData.town.height);
  });

  it('has demand chances that add up to 1', () => {
    const { slow, normal, busy } = gameData.demand.chances;
    expect(slow + normal + busy).toBeCloseTo(1, 9);
  });
});

describe('lookups', () => {
  it('find the right items', () => {
    expect(getZone('LOT').name).toBe('Empty space');
    expect(getBusiness('bar').name).toBe('Bar');
    expect(getFeeLevel('M').name).toBe('Mid');
  });

  it('give a clear error for an unknown id', () => {
    expect(() => getBusiness('bra' as BusinessId)).toThrow('Unknown business "bra"');
  });
});

describe('the checker catches a broken file', () => {
  it('a missing business', () => {
    const data = copy();
    data.businesses = data.businesses.filter((b: { id: string }) => b.id !== 'bar');
    const problems = validateGameData(data);
    expect(problems).toContain('businesses: expected 5, found 4');
    expect(problems).toContain('businesses: "bar" is missing');
  });

  it('a price written as text', () => {
    const data = copy();
    data.businesses[0].buildCost = '500';
    expect(validateGameData(data)).toContain('businesses[stall].buildCost: should be a number, found "500"');
  });

  it('a missing town guarantee', () => {
    const data = copy();
    delete data.town.minHqDistance;
    expect(validateGameData(data)).toContain('town.minHqDistance: should be a number, found undefined');
  });

  it('a missing Suspicion warning level', () => {
    const data = copy();
    delete data.suspicion.warnAt;
    expect(validateGameData(data)).toContain('suspicion.warnAt: should be a number, found undefined');
  });

  it('missing turn order or land boom settings', () => {
    const data = copy();
    delete data.turnOrder.coinFlip;
    delete data.land.priceRisePerBlockSold;
    const problems = validateGameData(data);
    expect(problems).toContain('turnOrder.coinFlip: should be true or false');
    expect(problems).toContain('land.priceRisePerBlockSold: should be a number, found undefined');
  });

  it('a missing boom rate, a rate on a zone that can’t be bought, or missing block effects', () => {
    const data = copy();
    data.town.zones.find((z: { code: string }) => z.code === 'R').priceRisePerBlockSold = null;
    data.town.zones.find((z: { code: string }) => z.code === 'STN').priceRisePerBlockSold = 0.03;
    delete data.blockEffects.villageSuspicionPerBlockPerMonth;
    const problems = validateGameData(data);
    expect(problems).toContain('town.zones[R].priceRisePerBlockSold: should be a number, found null');
    expect(problems).toContain('town.zones[STN].priceRisePerBlockSold: should be null, found 0.03');
    expect(problems).toContain('blockEffects.villageSuspicionPerBlockPerMonth: should be a number, found undefined');
  });

  it('a missing or wrong starting fee level', () => {
    const data = copy();
    data.start.feeLevel = 'X';
    expect(validateGameData(data)).toContain('start.feeLevel: should be one of L, M, H, found "X"');
  });

  it('a missing section', () => {
    const data = copy();
    delete data.bribe;
    expect(validateGameData(data)).toContain('bribe: section is missing');
  });

  it('demand chances that do not add up to 1', () => {
    const data = copy();
    data.demand.chances.busy = 0.15;
    expect(validateGameData(data).some((p) => p.startsWith('demand.chances: add up to'))).toBe(true);
  });

  it('zone counts that do not fill the town', () => {
    const data = copy();
    data.town.zones[0].countPerTown = 9;
    expect(validateGameData(data)).toContain('town.zones: counts add up to 39, but the town has 40 blocks');
  });

  it('loading a broken file stops with the list of problems', () => {
    const data = copy();
    delete data.shops;
    expect(() => loadGameData(data)).toThrow(/shops: section is missing/);
  });
});

describe('warnings', () => {
  it('warns when the two Empty-space boom rates differ', () => {
    const data = copy();
    data.land.priceRisePerBlockSold = 0.05;
    expect(findDataWarnings(data as never)).toEqual([
      'Empty space boom rate (0.09) differs from land.priceRisePerBlockSold (0.05); the game uses the zone\'s rate',
    ]);
  });

  it('the real file has none', () => {
    expect(findDataWarnings(gameData)).toEqual([]);
  });

  it('warns when the HQ zone price differs from start.hqValue', () => {
    const data = copy();
    data.town.zones.find((z: { code: string }) => z.code === 'HQ').price = 6000;
    expect(findDataWarnings(data as never)).toEqual([
      'HQ zone price (6000) differs from start.hqValue (5000); the game uses start.hqValue',
    ]);
  });
});
