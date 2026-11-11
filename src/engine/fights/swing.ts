// Gap swing of a won raid (rival rule, GDD §10): how much it moves the Net Worth gap, roughly.
// = loot (this month's line) + min(closeMonths, months left) × (its Normal-demand line
//   + for Shops the +5% it gives the owner's businesses).

import type { GameData } from '../../data';
import { monthIncome } from '../income';
import type { GameState } from '../state';
import type { Block } from '../town';
import { targetLine } from './targets';

/** The target's line at Normal demand (after Trust). Village and Shops lines don't depend on demand. */
export function normalLine(state: GameState, block: Block, data: GameData): number {
  if (!block.business) return targetLine(state, block, data);
  const inc = monthIncome(state, block.owner!, data);
  const line = inc.businesses.find((b) => b.blockId === block.id);
  return line ? (line.amount / line.demandMultiplier) * inc.trustMultiplier : 0;
}

/** What a Shops block adds to its owner's businesses this month through the Shops bonus. */
export function shopsBonusLine(state: GameState, block: Block, data: GameData): number {
  if (block.zone !== 'SHO') return 0;
  const inc = monthIncome(state, block.owner!, data);
  const bonus = data.blockEffects.shopsBusinessIncomeBonusPerBlock;
  const businesses = inc.businesses.reduce((sum, b) => sum + b.amount, 0) / (1 + inc.shopBlocks * bonus);
  return businesses * bonus * inc.trustMultiplier;
}

export function gapSwing(state: GameState, block: Block, data: GameData): number {
  const closed = Math.min(data.fights.closeMonths, data.game.months - state.month);
  return targetLine(state, block, data) + closed * (normalLine(state, block, data) + shopsBonusLine(state, block, data));
}
