// How many gang members a family has working, and how many are free.
// Each owned block needs its guards; a business's staff also guard its block.
// A business only needs its gang members once it is staffed; until then, just the zone's guards.

import type { GameData } from '../data';
import { businessData } from './blockRules';
import type { Owner, Town } from './town';

export function workingGangMembers(town: Town, owner: Owner, data: GameData): number {
  let needed = 0;
  for (const block of town.blocks) {
    if (block.owner !== owner) continue;
    const business = businessData(block, data);
    if (business && block.business!.staffed) needed += business.gangMembers;
    else if (block.zone === 'HQ') needed += data.start.hqGuards;
    else needed += data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
  }
  return needed;
}

export function freeGangMembers(town: Town, owner: Owner, total: number, data: GameData): number {
  return total - workingGangMembers(town, owner, data);
}
