// A simple bot player, for tests only (not used by the game).
// Each month: bribe at Suspicion 80+, buy one free empty space, build the best business it can
// afford, always keeping 1 month of salaries in reserve. Stays on Mid fees.

import type { GameData } from '../data';
import { bribeAction, buildAction, buyBlockAction, type ActionResult } from './actions';
import { forecast } from './forecast';
import type { GameState } from './state';

const BOT = 'player' as const;
// Test-only behaviour settings (not game numbers).
const BRIBE_AT = 80;
const RESERVE_MONTHS = 1;

function keepsReserve(r: ActionResult, data: GameData): r is { ok: true; state: GameState } {
  if (!r.ok) return false;
  const salaries = r.state.families[BOT].gangMembers * data.gangMembers.salaryPerMonth;
  return forecast(r.state, BOT, data).cashAtMonthEnd >= RESERVE_MONTHS * salaries;
}

export function simpleBotTurn(state: GameState, data: GameData): GameState {
  if (state.over) return state;
  let s = state;

  if (s.families[BOT].suspicion >= BRIBE_AT) {
    const r = bribeAction(s, BOT, data);
    if (r.ok) s = r.state;
  }

  const space = s.town.blocks.find((b) => b.owner === null && b.zone === 'LOT');
  if (space) {
    const r = buyBlockAction(s, BOT, space.id, data, { hireMissing: true });
    if (keepsReserve(r, data)) s = r.state;
  }

  const byIncome = [...data.businesses].sort((a, b) => b.incomePerMonth - a.incomePerMonth);
  const target = s.town.blocks.find((b) => b.owner === BOT && b.zone === 'LOT' && !b.business);
  if (target) {
    for (const business of byIncome) {
      const r = buildAction(s, BOT, target.id, business.id, data, { hireMissing: true });
      if (keepsReserve(r, data)) {
        s = r.state;
        break;
      }
    }
  }
  return s;
}
