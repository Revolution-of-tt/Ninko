// v16 rival habit eco.placeAware (S5c spec §3, GDD v3.3 §10.1): the rival picks business and space
// together, by what that block really earns. Pure helpers; rival.ts does the affordability check.

import type { Business, BusinessId, GameData } from '../data';
import { greyMultiplier } from './greyBonus';
import type { GameState } from './state';
import type { Block } from './town';

/**
 * Monthly net of `type` on `block`: base income × grey-block bonus × 1.3 if bonus space − its salaries
 * (Normal demand, before Shops and Trust: the same for every block, so it doesn't change the order).
 */
export function placeNet(state: GameState, block: Block, type: BusinessId, data: GameData): number {
  const b = data.businesses.find((x) => x.id === type)!;
  const base = b.incomePerMonth * greyMultiplier(state.town, block, type, data);
  return base * (block.bonus ? data.bonusSpace.incomeMultiplier : 1) - b.gangMembers * data.gangMembers.salaryPerMonth;
}

export interface Placement {
  block: Block;
  business: Business;
  net: number;
}

/**
 * Every (space × business) pair, best net first. `spaces` and `choices` come in their usual order;
 * the sort is stable, so ties keep space order, then business order. A pair whose income
 * (net + salaries) is below `minIncome` is dropped (0 = no minimum).
 */
export function placements(state: GameState, spaces: Block[], choices: Business[], minIncome: number, data: GameData): Placement[] {
  const pairs: Placement[] = [];
  for (const block of spaces) {
    for (const business of choices) {
      const net = placeNet(state, block, business.id, data);
      if (net + business.gangMembers * data.gangMembers.salaryPerMonth < minIncome) continue;
      pairs.push({ block, business, net });
    }
  }
  return pairs.sort((a, b) => b.net - a.net);
}
