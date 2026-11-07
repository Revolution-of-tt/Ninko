// "Forecast this month" for the side panel: Income, Salaries, Recruiting, Net.
// Income is exact: this month's demand is already known, and income uses last month's
// Trust and Suspicion. It uses the same code as End month, so they always agree.

import type { GameData } from '../data';
import { monthIncome } from './income';
import type { GameState } from './state';
import type { Owner } from './town';

export interface Forecast {
  income: number;
  salaries: number;
  /** Spent on recruiting this month (already paid). */
  recruiting: number;
  /** Income − Salaries − Recruiting. */
  net: number;
  /** Cash after End month (below 0 = bankrupt). */
  cashAtMonthEnd: number;
}

export function forecast(state: GameState, owner: Owner, data: GameData): Forecast {
  const f = state.families[owner];
  const income = monthIncome(state, owner, data).total;
  const salaries = f.gangMembers * data.gangMembers.salaryPerMonth;
  const recruiting = f.thisMonth.log.reduce((sum, e) => (e.kind === 'recruit' ? sum + e.cost : sum), 0);
  return {
    income,
    salaries,
    recruiting,
    net: income - salaries - recruiting,
    cashAtMonthEnd: f.cash + income - salaries,
  };
}
