// Put a guard back on a Village / Shops block that lost its guard in a fight (GDD v3.0 §11.3).
// Uses free gang members (or hires them); the block pays its fee / rent at once, like buying it.

import type { GameData } from '../../data';
import { settle, type ActionResult, type HireOption } from '../actions';
import { actionErrors } from '../actionErrors';
import { syncPayday } from '../payday';
import type { GameState } from '../state';
import { getBlock, type Owner } from '../town';
import { fightErrors as err } from './fightErrors';

export function reguardAction(
  state: GameState,
  owner: Owner,
  blockId: string,
  data: GameData,
  { hireMissing = false }: HireOption = {},
): ActionResult {
  if (state.over) return { ok: false, error: actionErrors.gameOver() };
  const block = getBlock(state.town, blockId);
  if (!block) return { ok: false, error: err.unknownBlock(blockId) };
  if (block.owner !== owner) return { ok: false, error: err.notYours() };
  if (block.zone !== 'R' && block.zone !== 'SHO') return { ok: false, error: err.notTownBlock() };
  if (!block.unguarded) return { ok: false, error: err.alreadyGuarded() };
  const f = state.families[owner];
  const guarded: GameState = {
    ...state,
    town: { ...state.town, blocks: state.town.blocks.map((b) => (b.id === blockId ? { ...b, unguarded: false } : b)) },
    families: {
      ...state.families,
      [owner]: { ...f, thisMonth: { ...f.thisMonth, log: [...f.thisMonth.log, { kind: 'guard', blockId }] } },
    },
  };
  return settle(state, syncPayday(guarded, owner, data), owner, data, hireMissing);
}
