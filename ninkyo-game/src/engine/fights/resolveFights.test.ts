// Fight rules 3e (resolve), 3f (losses), 3h (month-end costs).

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { convertAction } from '../landActions';
import { checkInvariants } from '../invariants';
import { resolveMonth } from '../resolveMonth';
import type { GameState } from '../state';
import { block, fightGame, forceRoll, free, ok, setBlock, withFamily } from './fightTestSupport';
import { orderFight } from './orderFight';
import { resolveFights } from './resolveFights';
import { defenseOf, targetLine, winChance } from './targets';

const salary = data.gangMembers.salaryPerMonth;

/** Player orders `n` fighters on `target`, roll forced to a win or a loss, fights resolve. */
function raid(s0: GameState, target: string, n: number, win: boolean): GameState {
  const s = ok(orderFight(s0, 'player', target, n, data));
  const chance = winChance(n, defenseOf(s, block(s, target), data).defense, data);
  return resolveFights(forceRoll(s, win, chance), data);
}

describe('losses (for good, round half up, free first)', () => {
  it('won with 6 on a bar (2 staff + 1 free): attacker loses 1, defender 2 = the free one, then 1 staff', () => {
    const s = fightGame({ playerFree: 6, rivalFree: 1 });
    const after = raid(s, 'D3', 6, true);
    const rec = after.fightLog[0];
    expect(rec).toMatchObject({ won: true, fighters: 6, guards: 2, defenderFree: 1, defense: 3.5, lostAttackers: 1, lostDefenders: 2, lostStaff: 1, cancelled: false });
    expect(after.families.player.gangMembers).toBe(s.families.player.gangMembers - 1);
    expect(after.families.rival.gangMembers).toBe(s.families.rival.gangMembers - 2);
    // The bar lost staff: back to "Ready · needs 2"; its last staff member is free now.
    expect(block(after, 'D3').business!.staffed).toBe(false);
    expect(free(after, 'rival')).toBe(1);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('lost with 4 on the same bar: attacker loses 2, defender 1 (only its free one, staff stay)', () => {
    const s = fightGame({ playerFree: 4, rivalFree: 1 });
    const rec = raid(s, 'D3', 4, false).fightLog[0];
    expect(rec).toMatchObject({ won: false, lostAttackers: 2, lostDefenders: 1, lostStaff: 0, loot: 0, closedUntil: null });
  });

  it('0.5 rounds up: a Village with 1 guard and no free loses its guard → unguarded, guard count frees up', () => {
    const s = fightGame({ playerFree: 3, rivalFree: 0 });
    const after = raid(s, 'A5', 3, true);
    expect(after.fightLog[0]).toMatchObject({ lostDefenders: 1, lostStaff: 1, lostAttackers: 1 });
    expect(block(after, 'A5').unguarded).toBe(true);
    expect(free(after, 'rival')).toBe(0);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it("lost members' salary for this month stays paid; it stops next month", () => {
    const s = fightGame({ playerFree: 6, rivalFree: 1 });
    const after = raid(s, 'D3', 6, true);
    const loot = after.fightLog[0].loot;
    const month = resolveMonth(after, data);
    // Cash at month end: no salary refund for the lost ones, the defender's cash is untouched.
    expect(month.families.player.cash).toBeCloseTo(s.families.player.cash - 6 * data.fights.prepCost + loot, 6);
    expect(month.families.rival.cash).toBeCloseTo(s.families.rival.cash, 6);
    expect(month.lastReports!.player.salaries).toBe(s.families.player.gangMembers * salary);
  });

  it("the defender keeps the income already paid for a line that stopped (lost staff)", () => {
    const s = fightGame({ playerFree: 6, rivalFree: 1 });
    const after = raid(s, 'D3', 6, true);
    const line = targetLine(s, block(s, 'D3'), data);
    expect(after.families.rival.thisMonth.keptIncome).toBeCloseTo(line, 6);
    expect(after.families.rival.payday).toEqual(s.families.rival.payday);
  });
});

describe('month-end costs', () => {
  it('attacker +20 Suspicion and −4 Trust, defender +5; no watched ×1.5', () => {
    const s = setBlock(fightGame({ playerFree: 4 }), 'D3', { watched: true });
    const calm = resolveMonth(s, data).lastReports!;
    const month = resolveMonth(raid(s, 'D3', 4, false), data);
    const you = month.lastReports!.player;
    const them = month.lastReports!.rival;
    expect(you.suspicionParts.fights).toBe(20);
    expect(them.suspicionParts.fights).toBe(5);
    expect(you.suspicionAfter).toBe(calm.player.suspicionAfter + 20);
    expect(them.suspicionAfter).toBe(calm.rival.suspicionAfter + 5);
    expect(you.fightTrust).toBe(4);
    expect(you.trustAfter).toBe(calm.player.trustAfter - 4);
    expect(them.trustAfter).toBe(calm.rival.trustAfter);
  });

  it('a Village raid costs 14 Trust', () => {
    const month = resolveMonth(raid(fightGame({ playerFree: 3, rivalFree: 0 }), 'A5', 3, false), data);
    expect(month.lastReports!.player.fightTrust).toBe(14);
  });

  it('rising Suspicion 20 / 30 / 40 for the 1st / 2nd / 3rd fight', () => {
    let s = fightGame({ playerFree: 20 });
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) {
      s = raid(s, 'D3', 1, false);
      seen.push(s.fightLog[s.fightLog.length - 1].suspicion);
      expect(s.families.player.thisMonth.fightSuspicion).toBe(seen[i]);
      s = { ...s, month: s.month + 1, families: { ...s.families, player: { ...s.families.player, thisMonth: { ...s.families.player.thisMonth, fightSuspicion: 0 } } } };
    }
    expect(seen).toEqual([20, 30, 40]);
  });

  it('fight Suspicion can trigger the police raid', () => {
    const s = withFamily(fightGame({ playerFree: 4 }), 'rival', { suspicion: 99 });
    const month = resolveMonth(raid(s, 'D3', 4, false), data);
    expect(month.lastReports!.rival.raid).not.toBeNull();
  });
});

describe('resolving', () => {
  it('cancelled when the target is gone: full refund, no Suspicion or Trust, not counted, no roll', () => {
    const s = fightGame({ playerFree: 4 });
    const ordered = ok(orderFight(s, 'player', 'D3', 4, data));
    const converted = ok(convertAction(withFamily(ordered, 'rival', { cash: 50000 }), 'rival', 'D3', 'rest', data));
    const after = resolveFights(converted, data);
    expect(after.fightLog[0]).toMatchObject({ cancelled: true, cancelReason: 'targetGone', suspicion: 0, trustCost: 0 });
    expect(after.families.player.cash).toBe(s.families.player.cash);
    expect(after.families.player.thisMonth.fightSuspicion).toBe(0);
    expect(after.rngState).toBe(converted.rngState);
    expect(after.families.player.thisMonth.fightReserved).toBe(0);
    expect(after.fightOrders).toEqual([]);
  });

  it("first mover's fight first; members lost in it can't fight in the second (cancelled: no fighters left)", () => {
    let s: GameState = { ...fightGame({ playerFree: 2, rivalFree: 6 }), firstMover: 'rival' };
    s = ok(orderFight(s, 'rival', 'B1', 6, data));
    s = ok(orderFight(s, 'player', 'D3', 2, data));
    // B1: 1 guard + 2 free = 3 defenders; rival wins → player loses 2 = both free ones.
    const chance = winChance(6, defenseOf(s, block(s, 'B1'), data).defense, data);
    const after = resolveFights(forceRoll(s, true, chance), data);
    expect(after.fightLog.map((f) => [f.attacker, f.cancelled])).toEqual([['rival', false], ['player', true]]);
    expect(after.fightLog[0].lostStaff).toBe(0);
    expect(after.fightLog[1].cancelReason).toBe('noFighters');
    expect(after.families.player.cash).toBe(s.families.player.cash + 2 * data.fights.prepCost);
  });

  it('same seed + same moves = same fights; a won raid draws exactly one roll', () => {
    const s = forceRoll(ok(orderFight(fightGame({ playerFree: 6 }), 'player', 'D3', 6, data)), true, 0.6);
    expect(resolveFights(s, data)).toEqual(resolveFights(s, data));
    const next = resolveFights(s, data).rngState;
    expect(next).toBe((s.rngState + 0x6d2b79f5) >>> 0);
  });

  it('no orders: the state is returned unchanged', () => {
    const s = fightGame();
    expect(resolveFights(s, data)).toBe(s);
  });
});
