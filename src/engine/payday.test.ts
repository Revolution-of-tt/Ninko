// Payday at the start of the month, the cash-in-hand rule, and Dismiss.

import { describe, expect, it } from 'vitest';
import { gameData as data, getBusiness } from '../data';
import { paydayWarning } from '../ui/view/paydayWarning';
import {
  bribeAction,
  buildAction,
  buyBlockAction,
  dismissAction,
  recruitAction,
  setFeeLevelAction,
  type ActionResult,
} from './actions';
import { startPayday } from './payday';
import { resolveMonth } from './resolveMonth';
import { rivalTurn } from './rival';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown, stage1Data } from './testSupport';
import { endMonth, newGame } from './turnFlow';

// Test town: player has HQ + 2 Village blocks (4 working of 6). Mid fees, Trust 50:
// income ¥800, salaries ¥600 → payday +¥200.
const before = (change: Partial<FamilyState> = {}): GameState => {
  const s = { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), demand: 'normal' as const };
  return { ...s, families: { ...s.families, player: { ...s.families.player, ...change } } };
};
const paid = (change: Partial<FamilyState> = {}) => startPayday(before(change), 'player', data);
/** After payday, also owning a free Empty space (no income, so payday is unchanged). */
const paidOwning = (id: string, change: Partial<FamilyState> = {}) =>
  startPayday(editBlock(before(change), id, { owner: 'player' }), 'player', data);
const you = (s: GameState) => s.families.player;
const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const error = (r: ActionResult): string => {
  if (r.ok) throw new Error('expected a refusal');
  return r.error;
};

describe('payday', () => {
  it('happens when a month starts, before planning', () => {
    const s = newGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });
    expect(you(s).cash).toBe(12200);
    expect(you(s).payday).toEqual({ income: 800, salaries: 600 });
  });

  it('uses this month’s demand and last month’s Trust, for businesses already open', () => {
    let s = editBlock(before({ trust: 75 }), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } });
    s = { ...s, month: 3, demand: 'busy' };
    const p = you(startPayday(s, 'player', data)).payday!;
    expect(p.income).toBeCloseTo((800 + 1600 * 1.3) * 1.1, 6);
  });

  it('a business still being built pays nothing', () => {
    const s = editBlock(before(), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } });
    expect(you(startPayday(s, 'player', data)).payday!.income).toBe(800);
  });

  it('happens again next month, and not after the game ends', () => {
    let s = newGame({ seed: 3, data });
    s = endMonth(s, data);
    expect(you(s).payday).not.toBeNull();
    while (!s.over) s = endMonth(s, data);
    expect(you(s).payday).toBeNull();
  });

  it('the month’s money is the same with payday as without it', () => {
    const moves = (s: GameState) => {
      let m = ok(buyBlockAction(s, 'player', 'D1', data));
      m = ok(buyBlockAction(m, 'player', 'A2', data));
      m = ok(buildAction(m, 'player', 'A2', 'stall', data, { hireMissing: true }));
      m = ok(recruitAction(m, 'player', 2, data));
      m = ok(setFeeLevelAction(m, 'player', 'H', data));
      return resolveMonth(m, data).lastReports!.player;
    };
    const withPayday = moves(paid());
    const withoutPayday = moves(before());
    expect(withPayday.cashAfter).toBeCloseTo(withoutPayday.cashAfter, 6);
    expect(withPayday.netWorth).toBeCloseTo(withoutPayday.netWorth, 6);
    expect(withPayday.income.total).toBeCloseTo(withoutPayday.income.total, 6);
  });
});

describe('anything that earns this month pays the moment you get it', () => {
  it('a Village block pays when bought', () => {
    const s = ok(buyBlockAction(paid(), 'player', 'D1', data));
    expect(you(s).cash).toBe(12200 - 1500 + 400);
  });

  it('a Shops block pays when bought', () => {
    const s = ok(buyBlockAction(paid(), 'player', 'F1', data, { hireMissing: true }));
    expect(you(s).cash).toBe(12200 - 4000 + 900);
  });

  it('a Street stall pays when built, and nothing more comes at month end', () => {
    const s = ok(buildAction(paidOwning('A2'), 'player', 'A2', 'stall', data));
    expect(you(s).cash).toBe(12200 - 500 + 400);
    expect(resolveMonth(s, data).lastReports!.player.cashAfter).toBe(you(s).cash);
  });

  it('a business that opens later doesn’t pay when built', () => {
    const s = paidOwning('A2', { gangMembers: 8 });
    const after = ok(buildAction(s, 'player', 'A2', 'bar', data));
    expect(you(after).cash).toBe(you(s).cash - 4000);
  });

  it('after everything has paid, month end moves no more money', () => {
    let s = ok(buyBlockAction(paid(), 'player', 'A2', data));
    s = ok(buildAction(s, 'player', 'A2', 'stall', data));
    expect(resolveMonth(s, data).lastReports!.player.cashAfter).toBe(you(s).cash);
  });
});

describe('cash can never go below ¥0 from a purchase', () => {
  it('buying', () => {
    expect(error(buyBlockAction(paid({ cash: 1099 }), 'player', 'D1', data))).toBe(
      'Not enough cash: this costs ¥1,500 and you have ¥1,299.',
    );
    const exact = ok(buyBlockAction(paid({ cash: 1300 }), 'player', 'D1', data));
    expect(you(exact).cash).toBeGreaterThanOrEqual(0);
  });

  it('what a purchase earns can’t pay for itself', () => {
    // ¥1,400 in hand; a Village costs ¥1,500 even though it would pay ¥400 at once.
    expect(error(buyBlockAction(paid({ cash: 1200 }), 'player', 'D1', data))).toMatch(/^Not enough cash/);
  });

  it('building', () => {
    expect(error(buildAction(paidOwning('A2', { cash: 0 }), 'player', 'A2', 'bar', data, { hireMissing: true }))).toMatch(/^Not enough cash/);
  });

  it('recruiting costs the recruit fee plus the first salary', () => {
    const s = paid({ cash: 150 }); // ¥350 after payday
    expect(error(recruitAction(s, 'player', 1, data))).toBe('Not enough cash: this costs ¥400 and you have ¥350.');
    const r = ok(recruitAction(paid(), 'player', 1, data));
    expect(you(r).cash).toBe(12200 - 400);
  });

  it('bribing', () => {
    expect(error(bribeAction(paid({ cash: 1000 }), 'player', data))).toBe('Not enough cash: this costs ¥2,000 and you have ¥1,200.');
  });

  it('nothing can be bought while cash is below ¥0', () => {
    const s = paid({ cash: -500 });
    expect(error(recruitAction(s, 'player', 1, data))).toMatch(/^Not enough cash/);
    expect(error(bribeAction(s, 'player', data))).toMatch(/^Not enough cash/);
  });
});

describe('payday is recalculated during planning', () => {
  it('raising and lowering fees moves cash at once', () => {
    let s = ok(setFeeLevelAction(paid(), 'player', 'H', data));
    expect(you(s).cash).toBe(12200 + 400);
    s = ok(setFeeLevelAction(s, 'player', 'L', data));
    expect(you(s).cash).toBe(12200 - 300);
  });

  it('lowering fees is refused if it would put cash below ¥0', () => {
    const s = paid({ cash: -100 }); // ¥100 after payday
    expect(error(setFeeLevelAction(s, 'player', 'L', data))).toBe('Lowering fees now would leave you with −¥200.');
  });
});

describe('Dismiss', () => {
  it('only free gang members; this month’s salary comes back', () => {
    const s = ok(dismissAction(paid(), 'player', 2, data)); // 2 free of 6
    expect(you(s).gangMembers).toBe(4);
    expect(you(s).cash).toBe(12200 + 200);
    expect(you(s).payday!.salaries).toBe(400);
  });

  it('refuses gang members who are guarding or running something', () => {
    expect(error(dismissAction(paid(), 'player', 3, data))).toBe(
      'You can only dismiss free gang members, and you have 2 free.',
    );
    expect(error(dismissAction(paid({ gangMembers: 4 }), 'player', 1, data))).toBe(
      'You can only dismiss free gang members, and you have 0 free.',
    );
  });

  it('refuses fewer than 1 or part of a person, and after the game is over', () => {
    expect(error(dismissAction(paid(), 'player', 0, data))).toBe('Dismiss at least 1 gang member.');
    expect(error(dismissAction(paid(), 'player', 1.5, data))).toBe('Dismiss at least 1 gang member.');
    expect(error(dismissAction({ ...paid(), over: true }, 'player', 1, data))).toBe('The game is over.');
  });

  it('the recruit cost is not refunded', () => {
    let s = ok(recruitAction(paid(), 'player', 1, data));
    s = ok(dismissAction(s, 'player', 1, data));
    expect(you(s).cash).toBe(12200 - 300); // the ¥100 salary came back, the ¥300 didn't
  });

  it('with fights off (Stage 1) the rival never dismisses', () => {
    let s = newGame({ seed: 11, data: stage1Data });
    while (!s.over) s = endMonth(s, stage1Data);
    expect(s.history.rival.flatMap((r) => r.log).some((e) => e.kind === 'dismiss')).toBe(false);
  });
});

describe('payday warning', () => {
  const broke = () => paid({ cash: 100, gangMembers: 12 }); // 100 + 800 − 1,200 = −300; 8 free

  it('shows the exact amount when payday leaves cash below ¥0', () => {
    expect(paydayWarning(broke())).toBe(
      'Payday left you at ¥-300. Dismiss free gang members, raise fees or sell land before ending the month, or you go bankrupt.',
    );
  });

  it('is not shown when cash is ¥0 or more', () => {
    expect(paydayWarning(paid())).toBeNull();
  });

  it('disappears after dismissing, or after raising fees', () => {
    expect(paydayWarning(ok(dismissAction(broke(), 'player', 3, data)))).toBeNull();
    expect(paydayWarning(ok(setFeeLevelAction(broke(), 'player', 'H', data)))).toBeNull();
  });

  it('updates the amount after a partial fix', () => {
    expect(paydayWarning(ok(dismissAction(broke(), 'player', 1, data)))).toMatch(/^Payday left you at ¥-200\./);
  });

  it('still below ¥0 at End month is the Bankrupt ending; fixing it isn’t', () => {
    const lost = endMonth(broke(), data);
    expect(lost.over).toBe(true);
    expect(you(lost).lost).toBe('bankrupt');
    const fixed = endMonth(ok(dismissAction(broke(), 'player', 3, data)), data);
    expect(you(fixed).lost).toBeNull();
  });
});

describe('the rival and payday', () => {
  const rivalGame = (cash: number, suspicion = 10, trust = 50): GameState => {
    const s = before();
    return startPayday({ ...s, families: { ...s.families, rival: { ...s.families.rival, cash, suspicion, trust } } }, 'rival', data);
  };

  it('spends only cash it has and keeps its reserve', () => {
    // Trust 85: no fee change, which moves cash after the last purchase.
    const s = rivalTurn(rivalGame(5000, 10, 85), data);
    const f = s.families.rival;
    expect(f.thisMonth.log.length).toBeGreaterThan(0);
    expect(f.cash).toBeGreaterThanOrEqual(2 * f.gangMembers * data.gangMembers.salaryPerMonth);
  });

  it('bribes only with enough cash for the bribe', () => {
    expect(rivalTurn(rivalGame(1500, 75), data).families.rival.thisMonth.log.some((e) => e.kind === 'bribe')).toBe(false); // ¥1,700
    expect(rivalTurn(rivalGame(1800, 75), data).families.rival.thisMonth.log[0].kind).toBe('bribe'); // ¥2,000
  });
});

describe('rename', () => {
  it('the stall is called Street stall', () => {
    expect(getBusiness('stall').name).toBe('Street stall');
  });
});
