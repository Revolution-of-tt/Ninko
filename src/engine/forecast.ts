// The Forecast box in the side panel: this month's payday and the cash you have now.
// Anything that earns this month pays the moment you get it, so nothing is left to come.

import type { GameData } from '../data';
import { paydayDue } from './payday';
import type { GameState } from './state';
import type { Owner } from './town';

export interface Forecast {
  /** Payday this month: income from everything you own. */
  income: number;
  /** Payday this month: salaries of all current gang members. */
  salaries: number;
  cashNow: number;
}

export function forecast(state: GameState, owner: Owner, data: GameData): Forecast {
  const { income, salaries } = paydayDue(state, owner, data);
  return { income, salaries, cashNow: state.families[owner].cash };
}
