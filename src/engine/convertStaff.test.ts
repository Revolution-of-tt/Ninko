// Converting and staff on opening (GDD v2.2 §6.6–6.7).

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { bribeAction } from './actions';
import { workingGangMembers } from './gangMembers';
import { checkInvariants } from './invariants';
import { convertAction, staffAction } from './landActions';
import { block, build, buy, free, game, nextMonth, nw, ok, paid, refused, staff, withFamily, you } from './landTestSupport';
import { paydayDue } from './payday';
import { resolveMonth } from './resolveMonth';
import { editBlock } from './testSupport';

describe('converting', () => {
  /** A stall on A2, built last month. */
  const stall = () => nextMonth(build(buy(game(), 'A2'), 'A2', 'stall'));

  it('stall → bar: new cost + 25% of the old, value swapped, builds at once and opens next month', () => {
    const s = stall();
    const before = you(s);
    const after = ok(convertAction(s, 'player', 'A2', 'bar', data));
    expect(before.cash - you(after).cash).toBeCloseTo(4000 + 125, 6);
    expect(you(after).businessValue).toBeCloseTo(before.businessValue - 0.7 * 500 + 0.7 * 4000, 6);
    expect(block(after, 'A2').business).toMatchObject({ type: 'bar', startedMonth: s.month, staffed: false });
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
    // No demolition month (v3.1): not ready this month, ready (and staffable) next month.
    expect(staffAction(after, 'player', 'A2', data, { hireMissing: true }).ok).toBe(false);
    expect(staffAction(nextMonth(after), 'player', 'A2', data, { hireMissing: true }).ok).toBe(true);
  });

  it('bar → venue opens after the venue’s 2 build months', () => {
    let s = nextMonth(build(buy(game(), 'A2'), 'A2', 'bar'));
    while (s.month < 4) s = nextMonth(s);
    const after = ok(convertAction(s, 'player', 'A2', 'ent', data, { hireMissing: true }));
    expect(block(after, 'A2').business).toMatchObject({ type: 'ent', startedMonth: 4 });
    expect(staffAction(nextMonth(after), 'player', 'A2', data, { hireMissing: true }).ok).toBe(false);
    expect(staffAction(nextMonth(nextMonth(after)), 'player', 'A2', data, { hireMissing: true }).ok).toBe(true);
  });

  it('converting into a Street stall opens it at once, staffed from the old business’s gang members', () => {
    const s = staff(nextMonth(build(buy(game(), 'A2'), 'A2', 'bar')), 'A2');
    const gangBefore = you(s).gangMembers;
    const barIncome = you(s).payday!.income;
    const after = ok(convertAction(s, 'player', 'A2', 'stall', data));
    expect(block(after, 'A2').business).toMatchObject({ type: 'stall', startedMonth: s.month, staffed: true });
    expect(you(after).gangMembers).toBe(gangBefore); // the bar's 2 cover the stall's 1: nobody hired
    // The bar's income already paid is kept, and the stall pays this month too.
    expect(you(after).payday!.income).toBeGreaterThan(barIncome);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('frees the old staff and keeps income already paid', () => {
    const s = stall();
    const freeBefore = free(s);
    const income = you(s).payday!.income;
    const after = ok(convertAction(s, 'player', 'A2', 'rest', data));
    expect(free(after)).toBe(freeBefore + 1);
    expect(you(after).payday!.income).toBeCloseTo(income, 6);
  });

  it('applies the new business’s Trust on build', () => {
    const after = ok(convertAction(stall(), 'player', 'A2', 'rest', data));
    expect(you(after).thisMonth.trustOnBuild).toBe(2);
  });

  it('converting there and back in one month never gains cash', () => {
    const s = stall();
    const there = ok(convertAction(s, 'player', 'A2', 'bar', data));
    const back = ok(convertAction(there, 'player', 'A2', 'stall', data));
    expect(you(back).cash).toBeLessThan(you(s).cash);
    expect(nw(back)).toBeLessThan(nw(s));
    expect(checkInvariants(back, data, 'planning')).toEqual([]);
  });

  it('refuses illegal converts', () => {
    const s = stall();
    expect(refused(convertAction(s, 'player', 'A2', 'stall', data))).toBe('This is already a Street stall.');
    expect(refused(convertAction(s, 'player', 'B2', 'bar', data))).toBe('You can only do that on your own block.');
    expect(refused(convertAction(buy(s, 'B2'), 'player', 'B2', 'bar', data))).toBe("There's no business here.");
    expect(refused(convertAction(s, 'player', 'A2', 'casino' as never, data))).toBe('There is no business called "casino".');
    expect(refused(convertAction(withFamily(s, 'player', { cash: 100 }), 'player', 'A2', 'bar', data))).toMatch(/^Not enough cash/);
  });
});

describe('staff on opening', () => {
  const ready = () => nextMonth(build(buy(game(), 'A2'), 'A2', 'bar'));

  it('a bar hires nobody, earns nothing until staffed, then earns at once', () => {
    const built = build(buy(game(), 'A2'), 'A2', 'bar');
    expect(you(built).thisMonth.recruited).toBe(0);
    const s = ready();
    const open = paydayDue(s, 'player', data).income;
    expect(open).toBe(800); // only the 2 Village blocks
    const cash = you(s).cash;
    const after = staff(s, 'A2');
    expect(you(after).payday!.income).toBeCloseTo(800 + 1600, 6);
    expect(you(after).cash - cash).toBeCloseTo(1600, 6);
    expect(workingGangMembers(after.town, 'player', data)).toBe(4 + 2);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('waiting for staff: no Suspicion, no monthly Trust, can’t be raided, still in Net Worth', () => {
    let s = ready();
    s = editBlock(s, 'A2', { business: { type: 'gam', startedMonth: 1, staffed: false } });
    s = withFamily(s, 'player', { suspicion: 99, trust: 50 });
    const after = resolveMonth(s, data);
    const r = after.lastReports!.player;
    expect(r.suspicionGain).toBe(0);
    expect(r.raid).toBeNull();
    expect(r.trustChange).toBe(0);
    expect(block(after, 'A2').business).not.toBeNull();
    expect(you(after).businessValue).toBeGreaterThan(0);
  });

  it('refuses before it’s ready, twice, or on a block with no business', () => {
    const built = build(buy(game(), 'A2'), 'A2', 'bar');
    expect(refused(staffAction(built, 'player', 'A2', data))).toBe("This business isn't ready yet. It can be staffed from month 2.");
    const s = staff(ready(), 'A2');
    expect(refused(staffAction(s, 'player', 'A2', data))).toBe('This business already has its gang members.');
    expect(refused(staffAction(s, 'player', 'B2', data))).toBe('You can only do that on your own block.');
  });

  it('hires the missing ones at ¥400 each, or says who is missing', () => {
    let s = withFamily(ready(), 'player', { gangMembers: 4 }); // 0 free
    s = paid(s);
    expect(refused(staffAction(s, 'player', 'A2', data))).toBe(
      'Not enough free gang members: this needs 2 and you have 0 free. Recruit more in the Gang tab.',
    );
    const after = staff(s, 'A2');
    expect(you(after).gangMembers).toBe(6);
    expect(you(after).cash - you(s).cash).toBeCloseTo(1600 - 800, 6);
  });

  it('with free gang members it works even when payday left you below ¥0', () => {
    const s = withFamily(ready(), 'player', { cash: -500 });
    expect(you(staff(s, 'A2')).cash).toBeCloseTo(-500 + 1600, 6);
  });

  it('a Street stall is staffed as part of building it', () => {
    const s = build(buy(game(), 'A2'), 'A2', 'stall');
    expect(block(s, 'A2').business!.staffed).toBe(true);
    expect(you(s).payday!.income).toBeCloseTo(800 + 400, 6);
  });

  it('an Empty space needs no guard, empty or under construction', () => {
    const before = workingGangMembers(game().town, 'player', data);
    const s = build(buy(game(), 'A2'), 'A2', 'bar');
    expect(workingGangMembers(s.town, 'player', data)).toBe(before);
  });

  it('a bribe still needs cash in hand', () => {
    expect(bribeAction(withFamily(game(), 'player', { cash: -1 }), 'player', data).ok).toBe(false);
  });
});
