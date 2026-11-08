// Checked planning actions. Each returns the new state, or a friendly error instead of throwing.
// Both families use these, so the rival can never break a rule either.
//
// How the checks work: the move is tried on a copy of the state (states are never changed
// in place), then the copy is checked, so the check always agrees with what the move really does.
//
// Cash rule (designer decision, 2026-11-07, matches the numbers sheet): a move is allowed if
// cash AT MONTH END stays at ¥0 or more = cash now + this month's income − salaries.
// This month's income is exact (demand is rolled before planning), so you may spend money
// you will earn later this month. Cash can dip below ¥0 during planning; bankruptcy is only
// checked at month end.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import { actionErrors as err } from './actionErrors';
import { forecast } from './forecast';
import { freeGangMembers, workingGangMembers } from './gangMembers';
import * as orders from './orders';
import type { GameState } from './state';
import type { Owner } from './town';

export type ActionResult = { ok: true; state: GameState } | { ok: false; error: string };

export interface HireOption {
  /** Recruit any missing gang members as part of this move (used by the Block panel). */
  hireMissing?: boolean;
}

const fail = (error: string): ActionResult => ({ ok: false, error });

function zoneName(code: string, data: GameData): string {
  return data.town.zones.find((z) => z.code === code)?.name ?? code;
}

/** Checks a tried move: optionally hires the shortfall, then checks gang members and cash. */
function settle(before: GameState, tried: GameState, owner: Owner, data: GameData, hire: boolean): ActionResult {
  let after = tried;
  const total = after.families[owner].gangMembers;
  const short = workingGangMembers(after.town, owner, data) - total;
  if (short > 0) {
    if (!hire) {
      const needed = workingGangMembers(after.town, owner, data) - workingGangMembers(before.town, owner, data);
      const free = freeGangMembers(before.town, owner, before.families[owner].gangMembers, data);
      return fail(err.notEnoughGangMembers(needed, free));
    }
    after = orders.recruit(after, owner, short, data);
  }
  const cashProblem = checkMonthEndCash(before, after, owner, data);
  if (cashProblem) return fail(err.notEnoughCash(cashProblem.endAfter, cashProblem.endBefore));
  return { ok: true, state: after };
}

/**
 * Refuses a move that leaves month-end cash below ¥0 and makes it worse than before
 * (so a move that only improves things is never blocked).
 */
function checkMonthEndCash(before: GameState, after: GameState, owner: Owner, data: GameData) {
  const endBefore = forecast(before, owner, data).cashAtMonthEnd;
  const endAfter = forecast(after, owner, data).cashAtMonthEnd;
  // Small tolerance so fractions of a yen from the Trust effect never block a move.
  if (endAfter < -1e-6 && endAfter < endBefore) return { endBefore, endAfter };
  return null;
}

function checkBuy(state: GameState, owner: Owner, blockId: string, data: GameData): string | null {
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return err.unknownBlock(blockId);
  if (block.owner === owner) return err.alreadyYours();
  if (block.owner !== null) return err.ownedByOther(owner === 'player');
  const zone = data.town.zones.find((z) => z.code === block.zone);
  if (!zone?.canTake) return err.cantBuy(zoneName(block.zone, data));
  return null;
}

function checkBuild(state: GameState, owner: Owner, blockId: string, type: BusinessId, data: GameData): string | null {
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return err.unknownBlock(blockId);
  if (!data.businesses.some((b) => b.id === type)) return err.unknownBusiness(type);
  if (block.owner !== owner) return err.notYourBlock();
  const zone = data.town.zones.find((z) => z.code === block.zone);
  if (!zone?.canBuild) return err.notEmptySpace();
  if (block.business) {
    const name = data.businesses.find((b) => b.id === block.business!.type)?.name ?? block.business.type;
    return err.alreadyBuilt(name);
  }
  return null;
}

export function buyBlockAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return fail(err.gameOver());
  const problem = checkBuy(state, owner, blockId, data);
  if (problem) return fail(problem);
  return settle(state, orders.buyBlock(state, owner, blockId, data), owner, data, hireMissing);
}

export function buildAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return fail(err.gameOver());
  const problem = checkBuild(state, owner, blockId, type, data);
  if (problem) return fail(problem);
  return settle(state, orders.startBusiness(state, owner, blockId, type, data), owner, data, hireMissing);
}

/** One click in the Block panel: buy a free Empty space and build on it, checked as one move. */
export function buyAndBuildAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return fail(err.gameOver());
  const buyProblem = checkBuy(state, owner, blockId, data);
  if (buyProblem) return fail(buyProblem);
  const bought = orders.buyBlock(state, owner, blockId, data);
  const buildProblem = checkBuild(bought, owner, blockId, type, data);
  if (buildProblem) return fail(buildProblem);
  return settle(state, orders.startBusiness(bought, owner, blockId, type, data), owner, data, hireMissing);
}

export function recruitAction(state: GameState, owner: Owner, count: number, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (!Number.isInteger(count) || count < 1) return fail(err.recruitAtLeastOne());
  return settle(state, orders.recruit(state, owner, count, data), owner, data, false);
}

export function setFeeLevelAction(state: GameState, owner: Owner, level: FeeLevelId, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (!data.protectionFees.levels.some((l) => l.id === level)) return fail(err.unknownFeeLevel(level));
  const after = orders.setFeeLevel(state, owner, level);
  const cashProblem = checkMonthEndCash(state, after, owner, data);
  if (cashProblem) return fail(err.feeWouldBankrupt(cashProblem.endAfter));
  return { ok: true, state: after };
}

export function bribeAction(state: GameState, owner: Owner, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (state.families[owner].thisMonth.bribes >= data.bribe.maxPerMonth) return fail(err.alreadyBribed());
  return settle(state, orders.bribe(state, owner, data), owner, data, false);
}

export interface MovePreview {
  ok: boolean;
  error: string | null;
  /** Everything the move costs now: land, building and any hiring. */
  cost: number;
  /** Gang members the move would recruit (hire-missing option). */
  hires: number;
}

/**
 * What a move would do, for showing on a button before the player clicks.
 * Pass the result of calling the action on `before`; nothing is changed.
 */
export function previewMove(before: GameState, owner: Owner, result: ActionResult): MovePreview {
  if (!result.ok) return { ok: false, error: result.error, cost: 0, hires: 0 };
  const a = before.families[owner].thisMonth;
  const b = result.state.families[owner].thisMonth;
  return { ok: true, error: null, cost: b.spent - a.spent, hires: b.recruited - a.recruited };
}
