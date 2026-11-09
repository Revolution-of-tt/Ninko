import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { buyBlockAction, recruitAction, type ActionResult } from './actions';
import { forecast } from './forecast';
import { formatYen } from './format';
import { createGame, type GameState } from './state';
import { normalTestTown } from './testSupport';
import { endMonthSteps, newGame } from './turnFlow';

const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const game = (): GameState => ({
  ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }),
  demand: 'normal',
});

describe('forecast', () => {
  it('shows this month’s payday and the cash you have', () => {
    expect(forecast(game(), 'player', data)).toEqual({ income: 800, salaries: 600, cashNow: 12000 });
  });

  it('includes new recruits in the salaries', () => {
    const f = forecast(ok(recruitAction(game(), 'player', 2, data)), 'player', data);
    expect(f).toMatchObject({ salaries: 800, cashNow: 11400 });
  });

  it('matches what the month really pays, on random towns and demand', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      let s = newGame({ seed, data });
      const free = s.town.blocks.filter((b) => b.owner === null && b.zone === 'LOT' && b.bonus);
      s = ok(buyBlockAction(s, 'player', free[0].id, data, { hireMissing: true }));
      const f = forecast(s, 'player', data);
      const report = endMonthSteps(s, data).after.lastReports!.player;
      expect(report.income.total).toBeCloseTo(f.income, 9);
      expect(report.salaries).toBeCloseTo(f.salaries, 9);
      expect(report.cashAfter).toBeCloseTo(f.cashNow, 9);
    }
  });
});

describe('money format', () => {
  it('uses ¥ with thousands separators, rounded to whole yen', () => {
    expect(formatYen(12000)).toBe('¥12,000');
    expect(formatYen(2261.18)).toBe('¥2,261');
    expect(formatYen(-900)).toBe('−¥900');
  });
});
