// This month's income for one family, as a breakdown (step 2 of the month order).
// Uses LAST month's Trust and Suspicion: call it before they are updated.

import type { BusinessId, GameData } from '../data';
import { businessData, openBusinessBlocks } from './blockRules';
import { demandMultiplier } from './demand';
import type { GameState } from './state';
import type { Owner } from './town';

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

export function monthIncome(state: GameState, owner: Owner, data: GameData): IncomeBreakdown {
  const family = state.families[owner];
  const owned = state.town.blocks.filter((b) => b.owner === owner);

  const villageBlocks = owned.filter((b) => b.zone === 'R').length;
  const feePerBlock = data.protectionFees.levels.find((l) => l.id === family.feeLevel)?.feePerBlock ?? 0;
  const fees = villageBlocks * feePerBlock;

  const shopBlocks = owned.filter((b) => b.zone === 'SHO').length;
  const unsafe = family.suspicion > data.shops.unsafeAboveSuspicion;
  const rentPerShop = data.shops.rentPerMonth * (unsafe ? data.shops.unsafeRentMultiplier : 1);
  const rent = shopBlocks * rentPerShop;

  const businesses = openBusinessBlocks(state.town, owner, state.month, data).map((block) => {
    const b = businessData(block, data)!;
    const dm = demandMultiplier(b, state.demand, data);
    const bonusMult = block.bonus ? data.bonusSpace.incomeMultiplier : 1;
    return { blockId: block.id, type: b.id, demandMultiplier: dm, bonus: block.bonus, amount: b.incomePerMonth * dm * bonusMult };
  });

  const subtotal = fees + rent + businesses.reduce((sum, b) => sum + b.amount, 0);
  const tm = trustMultiplier(family.trust, data);
  return { villageBlocks, fees, shopBlocks, rentPerShop, rent, businesses, subtotal, trustMultiplier: tm, total: subtotal * tm };
}
