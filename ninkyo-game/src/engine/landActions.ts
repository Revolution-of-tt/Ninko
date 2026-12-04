// Checked Sell, Convert and Staff moves (GDD v2.2 §6.5–6.7). Same contract as actions.ts:
// each returns the new state, or a friendly error instead of throwing.

import type { BusinessId, GameData } from '../data';
import { fail, lockProblem, settle, type ActionResult, type HireOption } from './actions';
import { actionErrors as err } from './actionErrors';
import { businessData, isClosed, isReady, needsStaff } from './blockRules';
import * as orders from './orders';
import type { GameState } from './state';
import type { Owner } from './town';

export function sellAction(state: GameState, owner: Owner, blockId: string, data: GameData): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (!data.selling.allowed) return fail(err.sellingOff());
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return fail(err.unknownBlock(blockId));
  if (block.owner !== owner) return fail(err.notYourSpace());
  if (block.zone !== 'LOT') return fail(err.onlySellEmptySpace());
  // Designer decision (2026-11-09): otherwise buy + stall + sell is a cash and Trust loop.
  if (state.families[owner].thisMonth.builtBlocks.includes(blockId)) return fail(err.builtThisMonth());
  return { ok: true, state: orders.sellBlock(state, owner, blockId, data) };
}

export function convertAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return fail(err.gameOver());
  if (!data.converting.allowed) return fail(err.convertingOff());
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return fail(err.unknownBlock(blockId));
  if (!data.businesses.some((b) => b.id === type)) return fail(err.unknownBusiness(type));
  if (block.owner !== owner) return fail(err.notYourSpace());
  const old = businessData(block, data);
  if (!old) return fail(err.noBusiness());
  if (old.id === type) return fail(err.sameBusiness(old.name));
  const lock = lockProblem(state, type, data);
  if (lock) return fail(lock);
  return settle(state, orders.convertBusiness(state, owner, blockId, type, data), owner, data, hireMissing);
}

export function staffAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return fail(err.gameOver());
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block) return fail(err.unknownBlock(blockId));
  if (block.owner !== owner) return fail(err.notYourSpace());
  const business = businessData(block, data);
  if (!business) return fail(err.noBusiness());
  if (block.business!.staffed) return fail(err.alreadyStaffed());
  if (!isReady(block, state.month, data)) return fail(err.notReadyToStaff(block.business!.startedMonth + business.buildMonths));
  return settle(state, orders.staffBusiness(state, owner, blockId, data), owner, data, hireMissing);
}

/** Staffs every business waiting for staff, hiring as needed, as one all-or-nothing move. */
export function staffAllAction(state: GameState, owner: Owner, data: GameData, opts: HireOption = {}): ActionResult {
  let s = state;
  for (const b of state.town.blocks) {
    // A business closed by a raid is left for when it reopens (S3; the Block panel can still staff it).
    if (b.owner !== owner || !needsStaff(b, state.month, data) || isClosed(b, state.month)) continue;
    const r = staffAction(s, owner, b.id, data, opts);
    if (!r.ok) return r;
    s = r.state;
  }
  return { ok: true, state: s };
}
