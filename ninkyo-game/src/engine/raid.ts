// Police raid at Suspicion 100 (rules approved by the designer, 2026-11-07):
//  - Only OPEN businesses can be raided.
//  - The lost one is the business with the highest Suspicion per month, incl. ×1.5 on watched spaces.
//    Tie → the most recently built one.
//  - The block stays the family's as an empty space; the staff become free gang members.
//  - Its share of build cost leaves business value (Net Worth). Suspicion → afterRaid.

import type { BusinessId, GameData } from '../data';
import { businessData, businessSuspicion, openBusinessBlocks } from './blockRules';
import type { Block, Owner, Town } from './town';

export interface RaidResult {
  blockId: string;
  type: BusinessId;
  /** Business value removed from Net Worth. */
  valueLost: number;
}

export function pickRaidTarget(town: Town, owner: Owner, month: number, data: GameData): Block | null {
  const open = openBusinessBlocks(town, owner, month, data);
  let target: Block | null = null;
  for (const block of open) {
    if (!target) {
      target = block;
      continue;
    }
    const s = businessSuspicion(block, data);
    const best = businessSuspicion(target, data);
    const newer = block.business!.startedMonth >= target.business!.startedMonth;
    if (s > best || (s === best && newer)) target = block;
  }
  return target;
}

/** Removes the raided business from the town. Returns the new town and what was lost (or null). */
export function applyRaid(
  town: Town,
  owner: Owner,
  month: number,
  data: GameData,
): { town: Town; raid: RaidResult | null } {
  const target = pickRaidTarget(town, owner, month, data);
  if (!target) return { town, raid: null };
  const business = businessData(target, data)!;
  return {
    town: { ...town, blocks: town.blocks.map((b) => (b.id === target.id ? { ...b, business: null } : b)) },
    raid: {
      blockId: target.id,
      type: business.id,
      valueLost: business.buildCost * data.land.businessValueShareOfBuildCost,
    },
  };
}
