// This month's income for one family, as a breakdown (step 2 of the month order).
// Uses LAST month's Trust and Suspicion: call it before they are updated.

import type { BusinessId, GameData, ZoneCode } from '../data';
import { activeTownBlocks, businessData, openBusinessBlocks } from './blockRules';
import { demandMultiplier } from './demand';
import { greyBonusFor, greyMultiplier } from './greyBonus';
import type { GameState } from './state';
import type { Block, Owner } from './town';

export interface BusinessIncome {
  blockId: string;
  type: BusinessId;
  demandMultiplier: number;
  bonus: boolean;
  /** Income multiplier from the family's Shops blocks (1 = no Shops). */
  shopsMultiplier: number;
  /** v16 grey-block bonus on this block (1 = none) and the grey zone that gives it. */
  greyMultiplier: number;
  greyZone: ZoneCode | null;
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

/** Shops effect: every open business earns (1 + bonus × Shops blocks owned), before the Trust effect. */
function shopsMultiplier(state: GameState, owner: Owner, data: GameData): number {
  // Closed or unguarded Shops blocks give no bonus (Stage 2 fights).
  const shops = activeTownBlocks(state.town, owner, 'SHO', state.month).length;
  return 1 + shops * data.blockEffects.shopsBusinessIncomeBonusPerBlock;
}

export function monthIncome(state: GameState, owner: Owner, data: GameData): IncomeBreakdown {
  const family = state.families[owner];
  // Only guarded, not-closed Village / Shops blocks pay (Stage 2 fights).
  const villageBlocks = activeTownBlocks(state.town, owner, 'R', state.month).length;
  const feePerBlock = data.protectionFees.levels.find((l) => l.id === family.feeLevel)?.feePerBlock ?? 0;
  const fees = villageBlocks * feePerBlock;

  const shopBlocks = activeTownBlocks(state.town, owner, 'SHO', state.month).length;
  const unsafe = family.suspicion > data.shops.unsafeAboveSuspicion;
  const rentPerShop = data.shops.rentPerMonth * (unsafe ? data.shops.unsafeRentMultiplier : 1);
  const rent = shopBlocks * rentPerShop;

  const shopsMult = shopsMultiplier(state, owner, data);
  const businesses = openBusinessBlocks(state.town, owner, state.month, data).map((block) => {
    const b = businessData(block, data)!;
    const dm = demandMultiplier(b, state.demand, data);
    const bonusMult = block.bonus ? data.bonusSpace.incomeMultiplier : 1;
    const grey = greyBonusFor(state.town, block, b.id, data);
    const base = b.incomePerMonth * grey.multiplier;
    return {
      blockId: block.id, type: b.id, demandMultiplier: dm, bonus: block.bonus, shopsMultiplier: shopsMult,
      greyMultiplier: grey.multiplier, greyZone: grey.zone, amount: base * dm * bonusMult * shopsMult,
    };
  });

  const subtotal = fees + rent + businesses.reduce((sum, b) => sum + b.amount, 0);
  const tm = trustMultiplier(family.trust, data);
  return { villageBlocks, fees, shopBlocks, rentPerShop, rent, businesses, subtotal, trustMultiplier: tm, total: subtotal * tm };
}

/**
 * About how much a block earns a month, for the Block panel:
 *  - a business: base income × grey-block bonus × bonus ×1.3 (if any) × Shops effect × Trust effect, at Normal demand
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
    return b.incomePerMonth * greyMultiplier(state.town, block, b.id, data) * (block.bonus ? data.bonusSpace.incomeMultiplier : 1) * shopsMultiplier(state, owner, data) * tm;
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
