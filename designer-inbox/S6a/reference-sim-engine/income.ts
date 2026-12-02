import { contractPay } from './opps';
// This month's income for one family, as a breakdown (step 2 of the month order).
// Uses LAST month's Trust and Suspicion: call it before they are updated.

import type { BusinessId, GameData } from '../data';
import { businessData, isActiveTownBlock, openBusinessBlocks } from './blockRules';
import { demandMultiplier } from './demand';
import { rules } from './v10';
import type { GameState } from './state';
import { sharesSide, type Block, type Owner, type Town } from './town';

export interface BusinessIncome {
  blockId: string;
  type: BusinessId;
  demandMultiplier: number;
  bonus: boolean;
  amount: number;
}

export interface IncomeBreakdown {
  villageBlocks: number;
  fees: number;
  shopBlocks: number;
  rentPerShop: number;
  rent: number;
  businesses: BusinessIncome[];
  /** Before the Trust effect. */
  subtotal: number;
  trustMultiplier: number;
  total: number;
}

/** income × (1 + (trust − 50) / 50 × 0.2): up to ±20% at Trust 0 or 100. */
export function trustMultiplier(trust: number, data: GameData): number {
  const middle = data.trust.max / 2;
  return 1 + ((trust - middle) / middle) * data.trust.incomeEffectAtExtremes;
}

/** v14 sims (Step 4 switches, off by default):
 *  data.greyBonus  = { FAC: { stall: 3 }, PORT: { bar: 1.3 }, OFF: { rest: 1.3 } }: a business sharing a side with that grey block earns × that.
 *  data.stallStreet = ¥ added to a stall's base income for each other OPEN stall of the same family sharing a side with it. */
export function greyMult(town: Town, block: Block, type: BusinessId, data: GameData): number {
  const g = (data as unknown as { greyBonus?: Record<string, Partial<Record<BusinessId, number>>> }).greyBonus;
  if (!g) return 1;
  let m = 1;
  for (const nb of town.blocks) if (g[nb.zone]?.[type] && sharesSide(nb, block)) m = Math.max(m, g[nb.zone]![type]!);
  return m;
}
export function placeBase(town: Town, owner: Owner, block: Block, type: BusinessId, data: GameData, month: number): number {
  const b = data.businesses.find((x) => x.id === type)!;
  const st = (data as unknown as { stallStreet?: number }).stallStreet ?? 0;
  let base = b.incomePerMonth;
  if (st && type === 'stall') base += st * town.blocks.filter((x) => x !== block && x.owner === owner && x.business?.type === 'stall' && x.business.staffed && sharesSide(x, block)).length;
  return base * greyMult(town, block, type, data);
}

export function monthIncome(state: GameState, owner: Owner, data: GameData): IncomeBreakdown {
  const family = state.families[owner];
  const owned = state.town.blocks.filter((b) => b.owner === owner);

  const villageBlocks = owned.filter((b) => b.zone === 'R' && isActiveTownBlock(b, state.month)).length;
  const feePerBlock = data.protectionFees.levels.find((l) => l.id === family.feeLevel)?.feePerBlock ?? 0;
  const fees = villageBlocks * feePerBlock;

  const shopBlocks = owned.filter((b) => b.zone === 'SHO' && isActiveTownBlock(b, state.month)).length;
  const unsafe = family.suspicion > data.shops.unsafeAboveSuspicion;
  const rentPerShop = data.shops.rentPerMonth * (unsafe ? data.shops.unsafeRentMultiplier : 1);
  const rent = shopBlocks * rentPerShop;

  const shopBlocksOwned = shopBlocks;
  const businesses = openBusinessBlocks(state.town, owner, state.month, data).map((block) => {
    const b = businessData(block, data)!;
    const dm = demandMultiplier(b, state.demand, data);
    const bonusMult = (block.bonus ? data.bonusSpace.incomeMultiplier : 1) * (1 + shopBlocksOwned * rules(data).shopBusinessBonus);
    return { blockId: block.id, type: b.id, demandMultiplier: dm, bonus: block.bonus, amount: placeBase(state.town, owner, block, b.id, data, state.month) * dm * bonusMult };
  });

  const subtotal = fees + rent + businesses.reduce((sum, b) => sum + b.amount, 0);
  const tm = trustMultiplier(family.trust, data);
  const contracts = contractPay(family, state.month);
  return { villageBlocks, fees, shopBlocks, rentPerShop, rent, businesses, subtotal, trustMultiplier: tm, total: subtotal * tm + contracts, ...(contracts ? { contracts } : {}) } as IncomeBreakdown;
}

/**
 * About how much a block earns a month, for the Block panel:
 *  - a business: base income × bonus ×1.3 (if any) × Trust effect, at Normal demand
 *    (demand can change by the time it opens, so Normal is the honest "about");
 *  - a Village block: the fee at your current level × Trust effect;
 *  - Shops: rent (halved while Suspicion is over the limit) × Trust effect.
 */
export function earningsEstimate(
  state: GameState,
  owner: Owner,
  block: Block,
  data: GameData,
  businessType?: BusinessId,
): number {
  const f = state.families[owner];
  const tm = trustMultiplier(f.trust, data);
  if (businessType) {
    const b = data.businesses.find((x) => x.id === businessType);
    if (!b) return 0;
    return b.incomePerMonth * (block.bonus ? data.bonusSpace.incomeMultiplier : 1) * tm;
  }
  if (block.zone === 'R') {
    return (data.protectionFees.levels.find((l) => l.id === f.feeLevel)?.feePerBlock ?? 0) * tm;
  }
  if (block.zone === 'SHO') {
    const unsafe = f.suspicion > data.shops.unsafeAboveSuspicion;
    return data.shops.rentPerMonth * (unsafe ? data.shops.unsafeRentMultiplier : 1) * tm;
  }
  return 0;
}
