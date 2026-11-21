// Checked planning actions. Each returns the new state, or a friendly error instead of throwing.
// Both families use these, so the rival can never break a rule either.
//
// How the checks work: the move is tried on a copy of the state (states are never changed
// in place), then the copy is checked, so the check always agrees with what the move really does.
//
// Cash rule (designer rule, 2026-11-08): payday comes at the start of the month and you spend
// the cash you have. A purchase must be covered by cash in hand, before anything it earns.
// Payday itself can leave cash below ¥0; then nothing can be bought until it's fixed.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import { actionErrors as err } from './actionErrors';
import { isUnlocked, unlockMonth } from './blockRules';
import { availableGangMembers, heldBack, workingGangMembers } from './gangMembers';
import * as orders from './orders';
import type { GameState } from './state';
import type { Owner } from './town';

export type ActionResult = { ok: true; state: GameState } | { ok: false; error: string };

export interface HireOption {
  /** Recruit any missing gang members as part of this move (used by the Block panel). */
  hireMissing?: boolean;
}

export const fail = (error: string): ActionResult => ({ ok: false, error });

function zoneName(code: string, data: GameData): string {
  return data.town.zones.find((z) => z.code === code)?.name ?? code;
}

/** Checks a tried move: optionally hires the shortfall, then checks gang members and cash. */
export function settle(before: GameState, tried: GameState, owner: Owner, data: GameData, hire: boolean): ActionResult {
  let after = tried;
  const total = after.families[owner].gangMembers;
  // Fighters ordered this month stay free but can't be used by other moves (GDD §11.1).
  const reserved = heldBack(after, owner);
  const short = workingGangMembers(after.town, owner, data) + reserved - total;
  if (short > 0) {
    if (!hire) {
      const needed = workingGangMembers(after.town, owner, data) - workingGangMembers(before.town, owner, data);
      const free = availableGangMembers(before, owner, data);
      return fail(err.notEnoughGangMembers(needed, free));
    }
    after = orders.recruit(after, owner, short, data);
  }
  const { cost } = moveCost(before, after, owner);
  const cash = before.families[owner].cash;
  // Small tolerance so fractions of a yen from the Trust effect never block a move.
  // A move that costs nothing (staffing with free gang members) is allowed even below ¥0.
  if (cost > 0 && cost > cash + 1e-6) return fail(err.notEnoughCash(cost, cash));
  return { ok: true, state: after };
}

/** What a move takes from cash: its price plus any new recruits' first salaries. */
function moveCost(before: GameState, after: GameState, owner: Owner) {
  const a = before.families[owner];
  const b = after.families[owner];
  const firstSalaries = (b.payday?.salaries ?? 0) - (a.payday?.salaries ?? 0);
  return { cost: b.thisMonth.spent - a.thisMonth.spent + firstSalaries, firstSalaries };
}

function checkBuy(state: GameState, owner: Owner, blockId: string, data: GameData): string | null {
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return err.unknownBlock(blockId);
  if (block.owner === owner) return err.alreadyYours();
  if (block.owner !== null) return err.ownedByOther(owner === 'player');
  const zone = data.town.zones.find((z) => z.code === block.zone);
  if (!zone?.canTake) return err.cantBuy(zoneName(block.zone, data));
  if (state.families[owner].thisMonth.soldBlocks.length > 0) return err.soldLandThisMonth();
  return null;
}

/** Unknown type, or locked until a later month (early lock, GDD v3.1 §6.4). */
export function lockProblem(state: GameState, type: BusinessId, data: GameData): string | null {
  const business = data.businesses.find((b) => b.id === type);
  if (!business) return err.unknownBusiness(type);
  return isUnlocked(type, state.month, data) ? null : err.locked(business.name, unlockMonth(type, data));
}

function checkBuild(state: GameState, owner: Owner, blockId: string, type: BusinessId, data: GameData): string | null {
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return err.unknownBlock(blockId);
  const lock = lockProblem(state, type, data);
  if (lock) return lock;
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
  const lock = lockProblem(state, type, data);
  if (lock) return fail(lock);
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
  const after = orders.setFeeLevel(state, owner, level, data);
  const before = state.families[owner].cash;
  const cash = after.families[owner].cash;
  if (cash < -1e-6 && cash < before - 1e-6) return fail(err.feeWouldBankrupt(cash));
  return { ok: true, state: after };
}

/** Dismiss FREE gang members only. This month's salary comes back; the recruit cost doesn't. */
export function dismissAction(state: GameState, owner: Owner, count: number, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (!Number.isInteger(count) || count < 1) return fail(err.dismissAtLeastOne());
  const free = availableGangMembers(state, owner, data);
  if (count > free) return fail(err.notEnoughToDismiss(free));
  return { ok: true, state: orders.dismiss(state, owner, count, data) };
}

export function bribeAction(state: GameState, owner: Owner, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (state.families[owner].thisMonth.bribes >= data.bribe.maxPerMonth) return fail(err.alreadyBribed());
  return settle(state, orders.bribe(state, owner, data), owner, data, false);
}

export interface MovePreview {
  ok: boolean;
  error: string | null;
  /** Everything the move costs now: land, building and any hiring with first salaries. */
  cost: number;
  /** Gang members the move would recruit (hire-missing option). */
  hires: number;
  /** The part of `cost` that is hiring: recruit cost plus first salaries. */
  hireCost: number;
}

/**
 * What a move would do, for showing on a button before the player clicks.
 * Pass the result of calling the action on `before`; nothing is changed.
 */
export function previewMove(before: GameState, owner: Owner, result: ActionResult): MovePreview {
  if (!result.ok) return { ok: false, error: result.error, cost: 0, hires: 0, hireCost: 0 };
  const { cost, firstSalaries } = moveCost(before, result.state, owner);
  const a = before.families[owner].thisMonth;
  const b = result.state.families[owner].thisMonth;
  const recruitCost = b.log.filter((e, i) => i >= a.log.length && e.kind === 'recruit').reduce((sum, e) => sum + (e.kind === 'recruit' ? e.cost : 0), 0);
  return { ok: true, error: null, cost, hires: b.recruited - a.recruited, hireCost: recruitCost + firstSalaries };
}
