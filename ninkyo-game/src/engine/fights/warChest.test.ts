// The rival's war chest, dismissing above it, guards back, restaffing, and turn order (GDD §10, fights.rival).

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { dismissAction } from '../actions';
import { availableGangMembers, workingGangMembers } from '../gangMembers';
import { checkInvariants } from '../invariants';
import { syncPayday } from '../payday';
import { rivalTurn } from '../rival';
import type { GameState } from '../state';
import { endMonthSteps, newGame } from '../turnFlow';
import type { Owner } from '../town';
import { block, fightGame, free, ok, setBlock, withFamily } from './fightTestSupport';
import { warChest } from './rivalFights';

const R = data.fights.rival;

function town({ month = 5, playerFree = 0, rivalFree = 0, history = [] as number[] } = {}): GameState {
  let s = fightGame({ month, playerFree, rivalFree });
  s = withFamily(s, 'rival', { cash: 60000, trust: 70 });
  return { ...syncPayday(s, 'rival', data), freeHistory: { player: history, rival: history.map(() => 0) } };
}

const setFree = (s: GameState, who: Owner, n: number) =>
  syncPayday(withFamily(s, who, { gangMembers: workingGangMembers(s.town, who, data) + n }), who, data);

describe('war chest size', () => {
  it('your lowest free count at the last 2 month ends, up to 5, at least 1 from month 3, 0 before', () => {
    expect(warChest(town({ month: 2, history: [4] }), 'rival', data)).toBe(0);
    expect(warChest(town({ month: 3, history: [] }), 'rival', data)).toBe(R.baseChest);
    expect(warChest(town({ history: [0, 5, 5] }), 'rival', data)).toBe(5);
    expect(warChest(town({ history: [8, 9] }), 'rival', data)).toBe(R.matchMax);
    expect(warChest(town({ history: [5, 0] }), 'rival', data)).toBe(1);
    expect(warChest(town({ history: [2, 4] }), 'rival', data)).toBe(2);
  });
});

describe('the rival keeps its war chest', () => {
  it('hires up to it and holds it back from its economy moves', () => {
    const after = rivalTurn(town({ history: [3, 3] }), data);
    expect(free(after, 'rival')).toBeGreaterThanOrEqual(3);
    expect(after.families.rival.thisMonth.chestReserved).toBe(3);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('keeps its reserve: hires only what it can afford', () => {
    const s = withFamily(town({ history: [5, 5] }), 'rival', { cash: 0 });
    expect(free(rivalTurn(s, data), 'rival')).toBe(0);
  });

  it('dismisses free gang members above the chest after its economy moves', () => {
    const after = rivalTurn(town({ history: [5, 0], rivalFree: 6 }), data);
    expect(free(after, 'rival')).toBe(1);
    expect(after.families.rival.thisMonth.log.at(-1)).toMatchObject({ kind: 'dismiss' });
  });

  it('before month 3 the chest is 0: it lets its starting free gang members go (as in the design sims)', () => {
    const s = newGame({ seed: 1, data });
    const rivalMovedFirst = s.firstMover === 'rival';
    const after = rivalMovedFirst ? s : endMonthSteps(s, data).planned;
    expect(availableGangMembers(after, 'rival', data)).toBe(0);
  });

  it('"hire 5, rival matches, dismiss": it pays for its 5 at most about a month after you let yours go', () => {
    // You hold 5 free at the end of months 3 and 4, dismiss them in month 5. No targets, so no raids.
    let s = setFree(town({ month: 3, rivalFree: 0 }), 'player', 5);
    const rivalFree: number[] = [];
    for (let month = 3; month <= 7; month++) {
      if (month === 5) s = ok(dismissAction(s, 'player', 5, data));
      const steps = endMonthSteps(s, data);
      rivalFree.push(free(steps.planned, 'rival'));
      s = steps.after;
    }
    // months 3, 4, 5, 6, 7 (after its turn, whichever family moves first)
    expect(Math.max(...rivalFree)).toBe(5);
    expect(rivalFree.filter((n) => n >= 5).length).toBeLessThanOrEqual(2);
    expect(rivalFree.slice(3)).toEqual([1, 1]);
  });
});

describe('start of its turn', () => {
  it('puts a guard back on an unguarded Village', () => {
    const s = setBlock(town({ rivalFree: 0 }), 'A5', { unguarded: true });
    const after = rivalTurn(syncPayday(s, 'rival', data), data);
    expect(block(after, 'A5').unguarded).toBe(false);
    expect(after.families.rival.thisMonth.log.some((e) => e.kind === 'guard')).toBe(true);
  });

  it("restaffs a business that lost staff, but not while it's closed", () => {
    const closed = setBlock(town({ rivalFree: 4 }), 'D3', { business: { type: 'bar', startedMonth: 1, staffed: false, closed: { from: 4, until: 6 } } });
    expect(block(rivalTurn(syncPayday(closed, 'rival', data), data), 'D3').business!.staffed).toBe(false);
    const reopened = { ...closed, month: 6 };
    expect(block(rivalTurn(syncPayday(reopened, 'rival', data), data), 'D3').business!.staffed).toBe(true);
  });
});

describe('same fight step whether it moves first or second', () => {
  // You have a den and 0 free: the rival raids it.
  const weak = () => {
    const s = setBlock(town({ rivalFree: 6 }), 'C3', { owner: 'player', business: { type: 'gam', startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });
    return setFree({ ...s, netBlocksBought: s.netBlocksBought + 1 }, 'player', 0); // + the den's 4 staff
  };

  it('moving second: its order is there when End month resolves fights', () => {
    const steps = endMonthSteps({ ...weak(), firstMover: 'player' }, data);
    expect(steps.planned.fightOrders.find((o) => o.attacker === 'rival')?.targetId).toBe('C3');
    expect(steps.beforeResults.fightLog.some((f) => f.attacker === 'rival' && !f.cancelled)).toBe(true);
  });

  it('moving first: it orders right after payday, before you plan', () => {
    const after = endMonthSteps({ ...weak(), firstMover: 'rival' }, data).after;
    const o = after.fightOrders.find((x) => x.attacker === 'rival');
    expect(o).toMatchObject({ targetId: 'C3', month: after.month });
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });
});
