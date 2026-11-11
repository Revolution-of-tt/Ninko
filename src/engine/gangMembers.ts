// How many gang members a family has working, and how many are free.
// Each owned block needs its guards; a business's staff also guard its block.
// A business only needs its gang members once it is staffed; until then, just the zone's guards.

import type { GameData } from '../data';
import { businessData } from './blockRules';
import type { GameState } from './state';
import type { Owner, Town } from './town';

export function workingGangMembers(town: Town, owner: Owner, data: GameData): number {
  let needed = 0;
  for (const block of town.blocks) {
    if (block.owner !== owner) continue;
    const business = businessData(block, data);
    if (business && block.business!.staffed) needed += business.gangMembers;
    else if (block.zone === 'HQ') needed += data.start.hqGuards;
    else if (block.unguarded) needed += 0; // its guard was lost in a fight
    else needed += data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
  }
  return needed;
}

/** Free gang members (not working). Ordered fighters are still free: they defend at home. */
export function freeGangMembers(town: Town, owner: Owner, total: number, data: GameData): number {
  return total - workingGangMembers(town, owner, data);
}

/** Free gang members held back this month: ordered fighters, or a rule-based family's war chest if bigger. */
export function heldBack(state: GameState, owner: Owner): number {
  const t = state.families[owner].thisMonth;
  return Math.max(t.fightReserved, t.chestReserved);
}

/** Free gang members that other moves may use: free minus those held back for fights. */
export function availableGangMembers(state: GameState, owner: Owner, data: GameData): number {
  const f = state.families[owner];
  return freeGangMembers(state.town, owner, f.gangMembers, data) - heldBack(state, owner);
}
