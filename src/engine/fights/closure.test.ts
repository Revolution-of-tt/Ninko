// Fight rules 3g (won raid: closure and loot) and 3i (re-guard).

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { isClosed } from '../blockRules';
import { monthIncome } from '../income';
import { checkInvariants } from '../invariants';
import { convertAction, sellAction } from '../landActions';
import { netWorth } from '../landValue';
import { syncPayday } from '../payday';
import type { GameState } from '../state';
import { block, fightGame, forceRoll, free, nextMonth, ok, refused, setBlock, withFamily } from './fightTestSupport';
import { fightErrors as err } from './fightErrors';
import { orderFight } from './orderFight';
import { reguardAction } from './reguard';
import { resolveFights } from './resolveFights';
import { defenseOf, targetLine, winChance } from './targets';

function wonRaid(s0: GameState, target: string, n: number): GameState {
  const s = ok(orderFight(s0, 'player', target, n, data));
  return resolveFights(forceRoll(s, true, winChance(n, defenseOf(s, block(s, target), data).defense, data)), data);
}

const rivalLines = (s: GameState) => monthIncome(s, 'rival', data).businesses.map((b) => b.blockId);

describe('a won raid closes the target for the next 2 paydays', () => {
  // Den E3 with 5 free defenders: 9 defenders, 50% = 4.5 → 5 lost, all free: the den keeps its staff.
  const raided = wonRaid(fightGame({ playerFree: 12, rivalFree: 5 }), 'E3', 12);

  it('raid in month 3 → closed in months 4 and 5, open again in month 6', () => {
    const rec = raided.fightLog[0];
    expect(rec).toMatchObject({ won: true, lostStaff: 0, closedUntil: 6 });
    expect(block(raided, 'E3').business).toMatchObject({ staffed: true, closed: { from: 4, until: 6 } });
    const months = [3, 4, 5, 6].map((m) => isClosed(block(raided, 'E3'), m));
    expect(months).toEqual([false, true, true, false]);
  });

  it('the raid month itself is still open: income, Suspicion and police raid as usual', () => {
    expect(rivalLines(raided)).toContain('E3');
    const r = nextMonth(raided).history.rival[0];
    expect(r.suspicionParts.businesses.map((b) => b.type)).toContain('gam');
    const police = nextMonth(withFamily(raided, 'rival', { suspicion: 99 })).history.rival[0];
    expect(police.raid?.blockId).toBe('E3');
  });

  it('while closed: no income, Suspicion, monthly Trust; police raids skip it; still in Net Worth', () => {
    const m4 = nextMonth(raided);
    expect(m4.month).toBe(4);
    expect(rivalLines(m4)).not.toContain('E3');
    expect(rivalLines(m4)).toContain('D3');
    expect(defenseOf(m4, block(m4, 'E3'), data).guards).toBe(4); // staff stay assigned
    const nwOpen = netWorth(raided, 'rival', data) - raided.families.rival.cash;
    const nwClosed = netWorth(m4, 'rival', data) - m4.families.rival.cash;
    expect(nwClosed).toBeGreaterThan(nwOpen); // business value kept, land grew
    // Push the rival to 100 this month (as if it had also been raided: +10 fight Suspicion).
    const hot = withFamily(m4, 'rival', { suspicion: 99, thisMonth: { ...m4.families.rival.thisMonth, fightSuspicion: 10 } });
    const end4 = nextMonth(hot);
    const r4 = end4.history.rival[1];
    expect(r4.suspicionParts.businesses.map((b) => b.type)).not.toContain('gam');
    expect(r4.raid?.blockId).toBe('D3'); // the closed den is skipped
    const m6 = nextMonth(nextMonth(m4));
    expect(m6.month).toBe(6);
    expect(rivalLines(m6)).toContain('E3');
  });

  it("loot = the target's line from this month's payday (after Trust); the defender's cash is untouched", () => {
    const s = withFamily(fightGame({ playerFree: 12, rivalFree: 5 }), 'rival', { trust: 80 });
    const before = syncPayday({ ...s, demand: 'busy' }, 'rival', data);
    const inc = monthIncome(before, 'rival', data);
    const line = inc.businesses.find((b) => b.blockId === 'E3')!.amount * inc.trustMultiplier;
    const after = wonRaid(before, 'E3', 12);
    expect(after.fightLog[0].loot).toBeCloseTo(line, 6);
    expect(line).toBeGreaterThan(6100); // Busy demand and Trust 80 both lift it
    expect(after.families.player.cash).toBeCloseTo(before.families.player.cash - 12 * data.fights.prepCost + line, 6);
    expect(after.families.rival.cash).toBe(before.families.rival.cash);
  });

  it('converting or selling ends the closure', () => {
    const m4 = withFamily(nextMonth(raided), 'rival', { cash: 50000 });
    const converted = ok(convertAction(m4, 'rival', 'E3', 'bar', data));
    expect(block(converted, 'E3').business!.closed).toBeUndefined();
    const sold = ok(sellAction(m4, 'rival', 'E3', data));
    expect(block(sold, 'E3').business).toBeNull();
  });
});

describe('a closed Village / Shops block has no block effect', () => {
  it('a closed Village pays no fee, gives no −1 Suspicion and no fee Trust', () => {
    const raided = wonRaid(fightGame({ playerFree: 8, rivalFree: 3 }), 'A5', 8);
    expect(block(raided, 'A5')).toMatchObject({ closed: { from: 4, until: 6 } });
    expect(block(raided, 'A5').unguarded).toBeUndefined();
    const m4 = nextMonth(raided);
    expect(monthIncome(m4, 'rival', data).villageBlocks).toBe(1);
    const r4 = nextMonth(m4).history.rival[1];
    expect(r4.suspicionParts.villages).toBe(-1);
    expect(targetLine(raided, block(raided, 'A5'), data)).toBeGreaterThan(0);
  });

  it('a closed Shops block pays no rent and gives no +5%', () => {
    const s = setBlock(fightGame({ playerFree: 8, rivalFree: 5 }), 'G1', { owner: 'rival' }); // G1's 2 guards leave 3 free
    const raided = wonRaid(syncPayday(s, 'rival', data), 'G1', 8);
    expect(raided.fightLog[0].trustCost).toBe(4); // G1 shares no side with a Village (F1 would: E1)
    const m4 = nextMonth(raided);
    const inc = monthIncome(m4, 'rival', data);
    expect(inc.shopBlocks).toBe(0);
    expect(inc.businesses.every((b) => b.shopsMultiplier === 1)).toBe(true);
    expect(monthIncome(nextMonth(nextMonth(m4)), 'rival', data).shopBlocks).toBe(1);
  });
});

describe('re-guarding an unguarded Village / Shops block', () => {
  // Rival Village A5 with no free: the guard is lost (0.5 rounds up) → unguarded.
  const lost = wonRaid(fightGame({ playerFree: 3, rivalFree: 0 }), 'A5', 3);

  it('unguarded: earns nothing, no block effect, until guarded again', () => {
    const m4 = nextMonth(lost);
    expect(monthIncome(m4, 'rival', data).villageBlocks).toBe(1);
    expect(isClosed(block(m4, 'A5'), 6)).toBe(false);
    expect(monthIncome(nextMonth(nextMonth(m4)), 'rival', data).villageBlocks).toBe(1); // still unguarded in month 6
  });

  it('putting a guard back (hire) pays its fee at once, like buying it', () => {
    const m6 = withFamily(nextMonth(nextMonth(nextMonth(lost))), 'rival', { cash: 5000 });
    expect(refused(reguardAction(m6, 'rival', 'A5', data))).toMatch(/^Not enough free gang members/);
    const guarded = ok(reguardAction(m6, 'rival', 'A5', data, { hireMissing: true }));
    const fee = data.protectionFees.levels.find((l) => l.id === m6.families.rival.feeLevel)!.feePerBlock;
    const tm = monthIncome(m6, 'rival', data).trustMultiplier;
    const hire = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;
    expect(guarded.families.rival.cash).toBeCloseTo(m6.families.rival.cash - hire + fee * tm, 6);
    expect(block(guarded, 'A5').unguarded).toBe(false);
    expect(free(guarded, 'rival')).toBe(0);
    expect(checkInvariants(guarded, data, 'planning')).toEqual([]);
  });

  it('refuses guarded, non-town and other families\' blocks', () => {
    expect(refused(reguardAction(lost, 'rival', 'B5', data))).toBe(err.alreadyGuarded());
    expect(refused(reguardAction(lost, 'rival', 'D3', data))).toBe(err.notTownBlock());
    expect(refused(reguardAction(lost, 'player', 'A5', data))).toBe(err.notYours());
  });
});
