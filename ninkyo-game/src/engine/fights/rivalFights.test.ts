// The rival's fight rules (GDD §10, fights.rival): when it raids, what it raids, its limits.
// Town: fightGame (rival bar D3, den E3 …) plus player businesses: den C3, venue A3, bar A4 as needed.

import { describe, expect, it } from 'vitest';
import { gameData as data, type BusinessId } from '../../data';
import { checkInvariants } from '../invariants';
import { syncPayday } from '../payday';
import { rivalTurn } from '../rival';
import type { GameState } from '../state';
import { workingGangMembers } from '../gangMembers';
import type { Owner } from '../town';
import { block, fightGame, free, setBlock, withFamily } from './fightTestSupport';
import type { FightRecord } from './fightTypes';
import { attackersFor, bestRaid } from './rivalFights';
import { defenseOf, winChance } from './targets';

const R = data.fights.rival;

/** Player businesses (open), the player with `playerFree` free, a rich rival with 2 free, payday up to date. */
function town(player: Partial<Record<string, BusinessId>>, { playerFree = 0, rivalFree = 2, month = 5 } = {}): GameState {
  let s = fightGame({ month, rivalFree, playerFree: 0 });
  for (const [id, type] of Object.entries(player)) {
    s = setBlock(s, id, { owner: 'player', business: { type: type!, startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });
  }
  s = { ...s, netBlocksBought: s.netBlocksBought + Object.keys(player).length };
  const setFree = (st: GameState, who: Owner, n: number) => withFamily(st, who, { gangMembers: workingGangMembers(st.town, who, data) + n });
  s = setFree(setFree(s, 'player', playerFree), 'rival', rivalFree);
  s = withFamily(s, 'rival', { cash: 60000, trust: 70 });
  return syncPayday(syncPayday(s, 'player', data), 'rival', data);
}

const order = (s: GameState) => s.fightOrders.find((o) => o.attacker === 'rival') ?? null;
const hit = (month: number, cancelled = false): FightRecord =>
  ({ month, attacker: 'player', defender: 'rival', cancelled, targetId: 'D3' }) as FightRecord;

describe('raid when you are weak (≤ 1 free gang member)', () => {
  it('raids your den when you have 0 or 1 free, at ≥ 60%', () => {
    for (const playerFree of [0, 1]) {
      const s = town({ C3: 'gam' }, { playerFree, rivalFree: 6 }); // 2 of them staff its waiting bar G3 first
      const after = rivalTurn(s, data);
      const o = order(after)!;
      expect(o.targetId).toBe('C3');
      const defense = defenseOf(after, block(after, 'C3'), data).defense;
      expect(o.fighters).toBeGreaterThanOrEqual(attackersFor(R.minChance, defense, data));
      expect(winChance(o.fighters, defense, data)).toBeGreaterThanOrEqual(R.minChance);
      expect(checkInvariants(after, data, 'planning')).toEqual([]);
    }
  });

  it("doesn't raid if you have 2 free", () => {
    expect(order(rivalTurn(town({ C3: 'gam' }, { playerFree: 2 }), data))).toBeNull();
  });

  it('skips targets worth less than minSwing to the gap (a bar: 1,600 × 3 < ¥8,000)', () => {
    expect(order(rivalTurn(town({ A4: 'bar' }), data))).toBeNull();
    expect(bestRaid(town({ A4: 'bar', A3: 'ent' }), 'rival', R.minChance, data)?.targetId).toBe('A3');
  });

  it('never raids a Village or Shops block', () => {
    const shops = setBlock(town({}), 'F1', { owner: 'player' });
    expect(order(rivalTurn(syncPayday(shops, 'player', data), data))).toBeNull();
    expect(bestRaid(shops, 'rival', 0.01, data)).toBeNull();
  });

  it('no raid before month 3', () => {
    expect(order(rivalTurn(town({ C3: 'gam' }, { month: 2 }), data))).toBeNull();
  });
});

describe('strike back', () => {
  it('the month after you hit it, even when you are not weak (≥ 50%)', () => {
    const s = { ...town({ C3: 'gam' }, { playerFree: 2, rivalFree: 12 }), fightLog: [hit(4)] };
    const o = order(rivalTurn(s, data))!;
    expect(o.targetId).toBe('C3');
    expect(winChance(o.fighters, defenseOf(s, block(s, 'C3'), data).defense, data)).toBeGreaterThanOrEqual(R.strikeBackChance);
  });

  it('not after a cancelled fight, and not for a hit 2 months ago', () => {
    const base = town({ C3: 'gam' }, { playerFree: 2, rivalFree: 12 });
    expect(order(rivalTurn({ ...base, fightLog: [hit(4, true)] }, data))).toBeNull();
    expect(order(rivalTurn({ ...base, fightLog: [hit(3)] }, data))).toBeNull();
  });
});

describe('limits', () => {
  it('Trust floor: no raid if its Trust would fall below 40', () => {
    const s = town({ C3: 'gam' });
    expect(order(rivalTurn(withFamily(s, 'rival', { trust: 43 }), data))).toBeNull(); // 43 − 4 < 40
    expect(order(rivalTurn(withFamily(s, 'rival', { trust: 44 }), data))).not.toBeNull();
  });

  it('Suspicion limit: Suspicion + 10 × fights it started must not be above 70', () => {
    const s = town({ C3: 'gam' });
    const earlier = { ...hit(3), attacker: 'rival' as const, defender: 'player' as const };
    expect(order(rivalTurn(withFamily(s, 'rival', { suspicion: 69 }), data))).not.toBeNull();
    expect(order(rivalTurn({ ...withFamily(s, 'rival', { suspicion: 61 }), fightLog: [earlier] }, data))).toBeNull(); // 61 + 10 > 70
    expect(order(rivalTurn({ ...withFamily(s, 'rival', { suspicion: 60 }), fightLog: [earlier] }, data))).not.toBeNull();
  });

  it('reserve: any raid must leave 2 months of salaries after prep and hires', () => {
    const s = town({ C3: 'gam' }, { rivalFree: 12 }); // enough free: no hires needed
    const salaries = s.families.rival.gangMembers * data.gangMembers.salaryPerMonth;
    const plan = bestRaid(s, 'rival', R.minChance, data)!;
    const prep = plan.fighters * data.fights.prepCost;
    const justEnough = withFamily(s, 'rival', { cash: R.reserveMonths * salaries + prep });
    expect(bestRaid(justEnough, 'rival', R.minChance, data)).not.toBeNull();
    const short = withFamily(s, 'rival', { cash: R.reserveMonths * salaries + prep - 1 });
    expect(bestRaid(short, 'rival', R.minChance, data)?.fighters ?? 0).toBeLessThan(plan.fighters);
  });

  it('it can hire its fighters; hires show as a normal recruit, the order stays out of the log', () => {
    const s = town({ C3: 'gam' }, { rivalFree: 0 });
    const after = rivalTurn(s, data);
    expect(order(after)).not.toBeNull();
    const log = after.families.rival.thisMonth.log;
    expect(log.some((e) => e.kind === 'recruit')).toBe(true);
    expect(free(after, 'rival')).toBeGreaterThanOrEqual(order(after)!.fighters);
  });
});
