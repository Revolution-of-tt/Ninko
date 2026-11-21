// "Pays back in ~N months on land you own" (GDD v3.1 §23, Build and Convert panels).
// GDD §6.4's payback without the land: build time + (build cost + extra + staff × recruit cost) ÷ (income − staff × salary).
// `extraCost` = the demolition fee when converting (25% of the old business's build cost).
// Income = the panel's "about ¥/month" estimate (Normal demand × bonus space × Shops × current Trust),
// so the two lines always agree. Not a game rule: only a hint for the player.

import type { BusinessId, GameData } from '../data';
import { earningsEstimate } from './income';
import type { GameState } from './state';
import type { Block, Owner } from './town';

/** Months until the business has paid for itself, or null if it never does (income ≤ salaries). */
export function paybackMonths(
  state: GameState,
  owner: Owner,
  block: Block,
  type: BusinessId,
  data: GameData,
  extraCost = 0,
): number | null {
  const b = data.businesses.find((x) => x.id === type);
  if (!b) return null;
  const net = earningsEstimate(state, owner, block, data, type) - b.gangMembers * data.gangMembers.salaryPerMonth;
  if (net <= 0) return null;
  return b.buildMonths + (b.buildCost + extraCost + b.gangMembers * data.gangMembers.recruitCost) / net;
}
