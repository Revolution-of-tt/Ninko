// Rival v2 economy habits (GDD v3.1 §10.1, docs/Rival_v2_spec.md): profiles, reserve, fees, build and buy
// limits, converting, posture, and the tier's first-mover cash. Fight habits: fights/rivalTierFights.test.ts.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { monthIncome } from './income';
import { netWorth } from './landValue';
import { businessChoices, rivalReserve, rivalTurn } from './rival';
import { baseProfile, postureOf, profileFor, profileThisMonth, tierProfile } from './rivalProfile';
import { createGame, firstMoverCash, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import { startPayday } from './payday';
import { newGame } from './turnFlow';

/** Test town in month `month`, the rival playing `tier`, rich, Normal demand, payday paid. */
function game(tier: number, month = 1, rivalCash = 60000, data_ = data): GameState {
  const s = createGame({ seed: 1, data: data_, town: normalTestTown(), demandMode: 'expected', tier });
  const rival = { ...s.families.rival, cash: rivalCash, trust: 70 };
  return startPayday({ ...s, month, demand: 'normal', families: { ...s.families, rival } }, 'rival', data_);
}
const log = (s: GameState) => s.families.rival.thisMonth.log;
const rivalBlocks = (s: GameState) => s.town.blocks.filter((b) => b.owner === 'rival');
const ids = (bs: { id: string }[]) => bs.map((b) => b.id);

describe('profiles', () => {
  it('tier 1 is exactly today’s rival', () => {
    expect(tierProfile(data, 1)).toEqual({ ...baseProfile(data), placeAware: true });
    expect(baseProfile(data)).toMatchObject({ reserveMode: 'months', reserveMonths: 2, bribeAt: 70, fees: 'rival', maxDens: Infinity, buyZones: 'all', convert: true });
    expect(baseProfile(data).fight).toMatchObject({ ...data.fights.rival, maxFighters: Infinity, attackFrom: 0, noSlow: false, chestRatio: 1, chestAfterHit: 0 });
  });

  it('a tier replaces only its own keys; fight: null keeps fights.rival', () => {
    const t2 = tierProfile(data, 2);
    expect(t2).toEqual({ ...baseProfile(data), reserveMonths: 1.25, convertMinGain: 1.5, placeAware: true });
    const t6 = tierProfile(data, 6);
    expect(t6).toMatchObject({ reserveMode: 'safe', reserveMonths: 0.5, fees: 'H', maxDens: 1, maxVenues: 1, densFrom: 10, buyZones: 'emptyThenShops', buyPerMonth: 3, convert: false });
    expect(t6.fight).toMatchObject({ weakAt: 99, minChance: 0.65, maxFighters: 20, attackFrom: 3, noSlow: true, chestRatio: 0.5, chestAfterHit: 5, dismissAbove: false });
    expect(t6.posture).toMatchObject({ behindAt: 0.1, aheadAt: 0.05 });
  });

  it('the rival plays the game’s tier; any other rule-based family tier 1', () => {
    const s = game(4);
    expect(profileFor(s, 'rival', data)).toEqual(tierProfile(data, 4));
    expect(profileFor(s, 'player', data)).toEqual(tierProfile(data, 1));
  });
});

describe('first mover cash', () => {
  it('comes from the tier', () => {
    expect([1, 2, 3, 4, 5, 6].map((t) => firstMoverCash(data, t))).toEqual([10600, 10600, 10600, 10200, 9800, 9800]);
    for (let seed = 1; seed <= 6; seed++) {
      const s = createGame({ seed, data, tier: 5 });
      const other = s.firstMover === 'player' ? 'rival' : 'player';
      expect(s.families[s.firstMover].cash).toBe(9800);
      expect(s.families[other].cash).toBe(data.start.cash);
      expect(s.rivalTier).toBe(5);
    }
    expect(createGame({ seed: 1, data }).rivalTier).toBe(data.rivalTiers.rank.startTier);
    expect(() => newGame({ seed: 1, data, tier: 7 })).toThrow();
  });
});

describe('reserve', () => {
  it("'months': reserveMonths × salaries", () => {
    const s = game(2);
    expect(rivalReserve(s, 'rival', tierProfile(data, 2), data)).toBeCloseTo(1.25 * s.families.rival.gangMembers * 100, 6);
  });

  it("'safe': max(0, (1 + reserveMonths) × salaries − a Slow payday)", () => {
    let s = editBlock(game(6, 5), 'A2', { owner: 'rival', business: { type: 'bar', startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });
    s = { ...s, families: { ...s.families, rival: { ...s.families.rival, gangMembers: 30 } } };
    const inc = monthIncome(s, 'rival', data);
    const slowBar = (inc.businesses[0].amount / inc.businesses[0].demandMultiplier) * 0.75;
    const slow = (inc.fees + inc.rent + slowBar) * inc.trustMultiplier;
    const p = tierProfile(data, 6);
    expect(rivalReserve(s, 'rival', p, data)).toBeCloseTo((1 + 0.5) * 30 * 100 - slow, 6);
    const tiny = { ...s, families: { ...s.families, rival: { ...s.families.rival, gangMembers: 4 } } };
    expect(rivalReserve(tiny, 'rival', p, data)).toBe(0);
  });
});

describe('fees', () => {
  it('fixed High from month 1 (tier 4); High in the last month with endgameFees (tier 3)', () => {
    expect(rivalTurn(game(4), data).families.rival.feeLevel).toBe('H');
    expect(rivalTurn(game(1), data).families.rival.feeLevel).not.toBe('H'); // Trust 70: today's rule keeps Mid
    expect(rivalTurn(game(3, 17), data).families.rival.feeLevel).not.toBe('H');
    expect(rivalTurn(game(3, data.game.months), data).families.rival.feeLevel).toBe('H');
  });
});

describe('what it builds', () => {
  it('minBuildIncome until month 5: nothing smaller than a restaurant', () => {
    const p = tierProfile(data, 4);
    expect(businessChoices(game(4, 5), 'rival', p, data).map((b) => b.id)).not.toContain('stall');
    expect(businessChoices(game(4, 6), 'rival', p, data).map((b) => b.id)).toContain('stall');
  });

  it('at most 1 den (from month 10) and 1 venue; behind: 2 dens', () => {
    const p = tierProfile(data, 6);
    expect(businessChoices(game(6, 9), 'rival', p, data).map((b) => b.id)).not.toContain('gam');
    expect(businessChoices(game(6, 10), 'rival', p, data).map((b) => b.id)).toContain('gam');
    const withDen = editBlock(game(6, 10), 'A2', { owner: 'rival', business: { type: 'gam', startedMonth: 10, staffed: false } });
    expect(businessChoices(withDen, 'rival', p, data).map((b) => b.id)).not.toContain('gam'); // counts one under construction
    expect(businessChoices(withDen, 'rival', { ...p, maxDens: 2 }, data).map((b) => b.id)).toContain('gam');
    const withVenue = editBlock(game(6, 10), 'A2', { owner: 'rival', business: { type: 'ent', startedMonth: 4, staffed: true } });
    expect(businessChoices(withVenue, 'rival', p, data).map((b) => b.id)).not.toContain('ent');
  });

  it('buildMinMonths and skipGamblingBelowTrust come from the tier', () => {
    const p = tierProfile(data, 4); // buildMinMonths 3: a venue started in month 15 opens in 17 → 2 months
    expect(businessChoices(game(4, 15), 'rival', p, data).map((b) => b.id)).not.toContain('ent');
    expect(businessChoices(game(4, 14), 'rival', p, data).map((b) => b.id)).toContain('ent');
  });
});

describe('what it buys', () => {
  it("'emptyThenShops': never a Village; at most buyPerMonth (3) blocks a month", () => {
    const after = rivalTurn(game(4, 2, 500000), data);
    const bought = log(after).filter((e) => e.kind === 'buy');
    expect(bought).toHaveLength(3);
    for (const e of bought) expect(after.town.blocks.find((b) => b.id === (e as { blockId: string }).blockId)!.zone).not.toBe('R');
    // With only Villages left it buys nothing.
    let onlyVillages = game(4, 2, 500000);
    for (const b of onlyVillages.town.blocks) {
      if (b.owner === null && (b.zone === 'LOT' || b.zone === 'SHO')) onlyVillages = editBlock(onlyVillages, b.id, { owner: 'player', bought: { bookValue: 1500, month: 1 } });
    }
    expect(log(rivalTurn(onlyVillages, data)).filter((e) => e.kind === 'buy')).toEqual([]);
    // Tier 1 (today) buys Villages then, without a monthly limit.
    const t1 = { ...onlyVillages, rivalTier: 1 };
    expect(log(rivalTurn(t1, data)).filter((e) => e.kind === 'buy').length).toBeGreaterThan(3);
  });
});

describe('converting', () => {
  it('convert: false = never converts (tier 3); tier 2 converts at 1.5×', () => {
    let s = game(3, 6, 50000);
    for (const b of s.town.blocks) if (b.owner === null) s = editBlock(s, b.id, { owner: 'player', bought: { bookValue: 1500, month: 1 } });
    s = editBlock(s, 'A2', { owner: 'rival', business: { type: 'rest', startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });
    expect(log(rivalTurn(s, data)).some((e) => e.kind === 'convert')).toBe(false);
    // Month 2 (venue and den locked): restaurant → bar is 1.78×: tier 2 (1.5×) converts, tier 1 (2×) doesn't.
    const m2 = { ...s, month: 2 };
    expect(log(rivalTurn({ ...m2, rivalTier: 2 }, data)).find((e) => e.kind === 'convert')).toMatchObject({ from: 'rest', to: 'bar' });
    expect(log(rivalTurn({ ...m2, rivalTier: 1 }, data)).some((e) => e.kind === 'convert')).toBe(false);
  });
});

describe('posture (behind / ahead by Net Worth, from month 4)', () => {
  const p = tierProfile(data, 6);
  /** The rival's cash set so its Net Worth is `share` × the player's. */
  function at(month: number, share: number): GameState {
    const s = game(6, month, 0);
    const target = netWorth(s, 'player', data) * share;
    const cash = target - (netWorth(s, 'rival', data) - s.families.rival.cash);
    return { ...s, families: { ...s.families, rival: { ...s.families.rival, cash } } };
  }

  it('behind at ≤ −10%, ahead at ≥ +5%, never before month 4', () => {
    expect(postureOf(at(4, 0.89), 'rival', p, data)).toBe('behind');
    expect(postureOf(at(4, 0.95), 'rival', p, data)).toBeNull();
    expect(postureOf(at(4, 1.06), 'rival', p, data)).toBe('ahead');
    expect(postureOf(at(3, 0.5), 'rival', p, data)).toBeNull();
    expect(postureOf(at(4, 0.5), 'rival', tierProfile(data, 4), data)).toBeNull(); // tier 4 has no posture
  });

  it('replaces the keys for that month, fight keys included', () => {
    expect(profileThisMonth(at(4, 0.89), 'rival', p, data)).toMatchObject({ reserveMonths: 0, maxDens: 2, fight: { weakAt: 4, minChance: 0.55, chestRatio: 0.5 } });
    expect(profileThisMonth(at(4, 1.06), 'rival', p, data)).toMatchObject({ reserveMonths: 2, maxDens: 1, fight: { weakAt: -1, minChance: 0.65 } });
    expect(profileThisMonth(at(4, 1), 'rival', p, data)).toEqual(p);
  });
});

describe('same checked actions in every tier', () => {
  it('a rich tier-6 rival in month 1 leaves cash ≥ 0 and owns only legal things', () => {
    const after = rivalTurn(game(6, 1, 12000), data);
    expect(after.families.rival.cash).toBeGreaterThanOrEqual(0);
    expect(ids(rivalBlocks(after).filter((b) => b.business?.type === 'ent' || b.business?.type === 'gam'))).toEqual([]);
  });
});
