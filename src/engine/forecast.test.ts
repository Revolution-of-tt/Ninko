import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { buyBlockAction, recruitAction, type ActionResult } from './actions';
import { forecast } from './forecast';
import { formatYen } from './format';
import { resolveMonth } from './resolveMonth';
import { createGame, type GameState } from './state';
import { normalTestTown } from './testSupport';

const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const game = (): GameState => ({
  ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }),
  demand: 'normal',
});

describe('forecast', () => {
  it('shows income, salaries, recruiting and net', () => {
    expect(forecast(game(), 'player', data)).toEqual({
      income: 800,
      salaries: 600,
      recruiting: 0,
      net: 200,
      cashAtMonthEnd: 10200,
    });
  });

  it('includes this month’s recruiting and the new salaries', () => {
    const f = forecast(ok(recruitAction(game(), 'player', 2, data)), 'player', data);
    expect(f).toMatchObject({ salaries: 800, recruiting: 600, net: 800 - 800 - 600, cashAtMonthEnd: 9400 });
  });

  it('matches what End month really pays, on random towns and demand', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      let s = createGame({ seed, data });
      const free = s.town.blocks.filter((b) => b.owner === null && b.zone === 'LOT' && b.bonus);
      s = ok(buyBlockAction(s, 'player', free[0].id, data, { hireMissing: true }));
      const f = forecast(s, 'player', data);
      const after = resolveMonth(s, data);
      expect(after.lastReports!.player.income.total).toBeCloseTo(f.income, 9);
      expect(after.families.player.cash).toBeCloseTo(f.cashAtMonthEnd, 9);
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
