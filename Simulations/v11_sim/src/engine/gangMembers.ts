// How many gang members a family has working, and how many are free.
// Each owned block needs its guards; a business's staff also guard its block.

import type { GameData } from '../data';
import { businessData } from './blockRules';
import { rules } from './v10';
import type { Owner, Town } from './town';

export function workingGangMembers(town: Town, owner: Owner, data: GameData): number {
  let needed = 0;
  for (const block of town.blocks) {
    if (block.owner !== owner) continue;
    const business = businessData(block, data);
    const r = rules(data);
    if (business && (!r.staffOnOpen || block.business!.staffed)) needed += business.gangMembers;
    else if ((block.zone === 'R' || block.zone === 'SHO') && block.unguarded) needed += 0;
    else if (block.zone === 'HQ') needed += data.start.hqGuards;
    else if (block.zone === 'LOT' && r.noGuardEmpty) needed += 0;
    else needed += data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
  }
  return needed;
}

export function freeGangMembers(town: Town, owner: Owner, total: number, data: GameData): number {
  return total - workingGangMembers(town, owner, data);
}

/** v11 fights: free gang members kept back for a fight order or a war chest (0 when fights are off). */
export function reservedGangMembers(f: { thisMonth: { fightReserved?: number } }): number {
  return f.thisMonth.fightReserved ?? 0;
}
