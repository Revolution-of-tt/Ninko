// Shared helpers for the selling, converting and staffing tests (not used by the game).

import { gameData as data, type BusinessId } from '../data';
import { buildAction, buyBlockAction, type ActionResult } from './actions';
import { freeGangMembers } from './gangMembers';
import { staffAction, sellAction } from './landActions';
import { netWorth } from './landValue';
import { startPayday } from './payday';
import { resolveMonth } from './resolveMonth';
import { createGame, type FamilyState, type GameState } from './state';
import { normalTestTown } from './testSupport';
import type { Owner } from './town';

export const FEE = data.selling.agentFee;
export const BOOM = 1 + data.land.priceRisePerBlockSold;
export const BASE = 1500;

export const withFamily = (s: GameState, who: Owner, change: Partial<FamilyState>): GameState => ({
  ...s,
  families: { ...s.families, [who]: { ...s.families[who], ...change } },
});
export const paid = (s: GameState): GameState => startPayday(startPayday(s, 'player', data), 'rival', data);
/** Land boom on, no rival turns unless a test makes them; plenty of cash and gang members. */
export function game(cash = 200000, gangMembers = 30): GameState {
  const s = createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected' });
  return paid(withFamily({ ...s, demand: 'normal' }, 'player', { cash, gangMembers }));
}
export const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(`expected success, got: ${r.error}`);
  return r.state;
};
export const refused = (r: ActionResult): string => {
  if (r.ok) throw new Error('expected a refusal, but the move was allowed');
  return r.error;
};
export const nextMonth = (s: GameState): GameState => paid(resolveMonth(s, data));
export const you = (s: GameState) => s.families.player;
export const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;
export const free = (s: GameState) => freeGangMembers(s.town, 'player', you(s).gangMembers, data);
export const buy = (s: GameState, id: string, who: Owner = 'player') => ok(buyBlockAction(s, who, id, data, { hireMissing: true }));
export const build = (s: GameState, id: string, type: BusinessId) => ok(buildAction(s, 'player', id, type, data, { hireMissing: true }));
export const sell = (s: GameState, id: string) => ok(sellAction(s, 'player', id, data));
export const staff = (s: GameState, id: string) => ok(staffAction(s, 'player', id, data, { hireMissing: true }));
export const nw = (s: GameState) => netWorth(s, 'player', data);
/** A bar on A2, built and staffed last month: open now. */
export function openBar(): GameState {
  let s = nextMonth(build(buy(game(), 'A2'), 'A2', 'bar'));
  s = staff(s, 'A2');
  return s;
}
