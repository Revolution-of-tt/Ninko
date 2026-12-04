// Rival v2 fight habits (docs/Rival_v2_spec.md "fight keys"): attackFrom, noSlow, weakAt (−1 = only
// strikes back; 99 = always, v15), maxFighters, chestRatio, chestAfterHit, dismissAbove false, late (v15).

import { describe, expect, it } from 'vitest';
import { gameData as data, type BusinessId } from '../../data';
import { workingGangMembers } from '../gangMembers';
import { syncPayday } from '../payday';
import { profileThisMonth, tierProfile, type FightProfile } from '../rivalProfile';
import type { GameState } from '../state';
import type { Owner } from '../town';
import { fightGame, free, setBlock, withFamily } from './fightTestSupport';
import type { FightRecord } from './fightTypes';
import { bestRaid, decideRaid, fightStepAfter, warChest } from './rivalFights';

/** Player den on C3 (open), the player with `playerFree` free, a rich rival with `rivalFree` free. */
function town({ playerFree = 0, rivalFree = 6, month = 7, demand = 'normal' as GameState['demand'] } = {}): GameState {
  let s = fightGame({ month, rivalFree, playerFree: 0 });
  const type: BusinessId = 'gam';
  s = setBlock(s, 'C3', { owner: 'player', business: { type, startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });
  s = { ...s, netBlocksBought: s.netBlocksBought + 1, demand };
  const setFree = (st: GameState, who: Owner, n: number) => withFamily(st, who, { gangMembers: workingGangMembers(st.town, who, data) + n });
  s = setFree(setFree(s, 'player', playerFree), 'rival', rivalFree);
  s = withFamily(s, 'rival', { cash: 60000, trust: 70, suspicion: 0 });
  return syncPayday(syncPayday(s, 'player', data), 'rival', data);
}
const order = (s: GameState) => s.fightOrders.find((o) => o.attacker === 'rival') ?? null;
const hitBy = (month: number): FightRecord => ({ month, attacker: 'player', defender: 'rival', cancelled: false, targetId: 'D3' }) as FightRecord;
const t = (tier: number): FightProfile => tierProfile(data, tier).fight;

describe('when it attacks', () => {
  it('attackFrom: tier 3 never before month 7', () => {
    expect(order(decideRaid(town({ month: 6 }), 'rival', data, t(3)))).toBeNull();
    expect(order(decideRaid(town({ month: 7 }), 'rival', data, t(3)))?.targetId).toBe('C3');
  });

  it('noSlow: never in a Slow month', () => {
    expect(order(decideRaid(town({ demand: 'slow' }), 'rival', data, t(3)))).toBeNull();
    expect(order(decideRaid(town({ demand: 'busy' }), 'rival', data, t(3)))).not.toBeNull();
  });

  it('weakAt: tier 6 attacks when you have 4 free, tier 3 only at ≤ 1; behind (weakAt 4) not at 5', () => {
    expect(order(decideRaid(town({ playerFree: 4, rivalFree: 12 }), 'rival', data, t(6)))?.targetId).toBe('C3');
    expect(order(decideRaid(town({ playerFree: 4, rivalFree: 12 }), 'rival', data, t(3)))).toBeNull();
    expect(order(decideRaid(town({ playerFree: 5, rivalFree: 12 }), 'rival', data, { ...t(6), weakAt: 4 }))).toBeNull();
  });

  it('weakAt 99 (tiers 4–6, v15): attacks whenever the usual test passes', () => {
    const s = town({ playerFree: 2, rivalFree: 12 });
    expect(order(decideRaid(s, 'rival', data, t(6)))?.targetId).toBe('C3');
    expect(order(decideRaid(s, 'rival', data, { ...t(6), weakAt: 1 }))).toBeNull();
  });

  it('late (v15): from month 13 Suspicion up to 75 is fine (cap 60 before)', () => {
    const at = (month: number) => withFamily(town({ month }), 'rival', { suspicion: 70 });
    const fightIn = (s: GameState) => profileThisMonth(s, 'rival', tierProfile(data, 4), data).fight;
    expect(order(decideRaid(at(12), 'rival', data, fightIn(at(12))))).toBeNull();
    expect(order(decideRaid(at(13), 'rival', data, fightIn(at(13))))?.targetId).toBe('C3');
  });

  it('weakAt −1 (ahead): only strikes back', () => {
    const ahead = { ...t(6), weakAt: -1 };
    expect(order(decideRaid(town({ playerFree: 0 }), 'rival', data, ahead))).toBeNull();
    const hit = { ...town({ playerFree: 0 }), fightLog: [hitBy(6)] };
    expect(order(decideRaid(hit, 'rival', data, ahead))?.targetId).toBe('C3');
  });

  it('maxFighters caps the attackers', () => {
    const plan = bestRaid(town(), 'rival', 0.65, data, t(6))!;
    expect(plan.fighters).toBeLessThanOrEqual(20);
    const capped = bestRaid(town(), 'rival', 0.65, data, { ...t(6), maxFighters: plan.fighters - 1 });
    expect(capped === null || capped.fighters <= plan.fighters - 1).toBe(true);
    expect(bestRaid(town(), 'rival', 0.65, data, { ...t(6), maxFighters: 1 })).toBeNull();
  });
});

describe('war chest', () => {
  const withHistory = (history: number[], fightLog: FightRecord[] = []) => ({
    ...town({ month: 8 }),
    freeHistory: { player: history, rival: history.map(() => 0) },
    fightLog,
  });

  it('chestRatio 0.5: half of your lowest free count, rounded up, up to 12', () => {
    expect(warChest(withHistory([6, 7]), 'rival', data, t(6))).toBe(3);
    expect(warChest(withHistory([5, 9]), 'rival', data, t(6))).toBe(3);
    expect(warChest(withHistory([30, 30]), 'rival', data, t(6))).toBe(12);
    expect(warChest(withHistory([6, 7]), 'rival', data, t(1))).toBe(5); // tier 1: all of it, up to 5
  });

  it('chestAfterHit: at least 5 for 3 months after you attacked it', () => {
    expect(warChest(withHistory([0, 0], [hitBy(5)]), 'rival', data, t(6))).toBe(5); // month 8 − 5 = 3
    expect(warChest(withHistory([0, 0], [hitBy(4)]), 'rival', data, t(6))).toBe(1); // 4 months ago: back to baseChest
    expect(warChest(withHistory([0, 0], [hitBy(7)]), 'rival', data, t(1))).toBe(1); // tier 1 has no chestAfterHit
  });

  it('dismissAbove false: keeps free gang members above its chest', () => {
    const s = town({ month: 8, rivalFree: 10 });
    expect(free(fightStepAfter(s, 'rival', data, t(6)), 'rival')).toBe(10);
    expect(free(fightStepAfter(s, 'rival', data, t(1)), 'rival')).toBeLessThan(10);
  });
});
