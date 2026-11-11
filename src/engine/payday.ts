// Payday at the start of the month (designer rule, 2026-11-08).
// One rule for players: anything that earns this month pays the moment you get it.
//
// When a month starts, each family receives this month's income and pays all salaries.
// During planning the payday is kept up to date: a block bought or a Street stall built
// pays at once, a recruit pays a first salary when hired, and changing the fee level or
// dismissing gang members recalculates it. The month's money totals stay the same as the
// numbers sheet; only the moment the money moves is different.
// Income already paid for a business that is then sold or converted is kept (keptIncome).

import type { GameData } from '../data';
import { monthIncome } from './income';
import type { GameState, Payday } from './state';
import type { Owner } from './town';

/** What this month's payday should be right now. */
export function paydayDue(state: GameState, owner: Owner, data: GameData): Payday {
  return {
    income: monthIncome(state, owner, data).total + state.families[owner].thisMonth.keptIncome,
    // Gang members lost in a fight this month: their salary stays paid (GDD §11.3).
    salaries: (state.families[owner].gangMembers + state.families[owner].thisMonth.lostInFights) * data.gangMembers.salaryPerMonth,
  };
}

/** Brings a family's payday up to date, moving only the difference into or out of cash. */
export function syncPayday(state: GameState, owner: Owner, data: GameData): GameState {
  const f = state.families[owner];
  if (!f.payday) return state; // payday hasn't happened this month
  const due = paydayDue(state, owner, data);
  const cash = f.cash + (due.income - f.payday.income) - (due.salaries - f.payday.salaries);
  return { ...state, families: { ...state.families, [owner]: { ...f, cash, payday: due } } };
}

/** The start-of-month payday for one family. */
export function startPayday(state: GameState, owner: Owner, data: GameData): GameState {
  const f = state.families[owner];
  const started = { ...state, families: { ...state.families, [owner]: { ...f, payday: { income: 0, salaries: 0 } } } };
  return syncPayday(started, owner, data);
}
