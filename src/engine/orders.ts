// Basic planning moves. Each pays at once and is logged in thisMonth.
// M3: no checks yet. M4 wraps these with validation and friendly error messages.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import { blockPrice } from './blockRules';
import type { FamilyState, GameState } from './state';
import type { Owner } from './town';

function updateFamily(state: GameState, owner: Owner, change: (f: FamilyState) => FamilyState): GameState {
  return { ...state, families: { ...state.families, [owner]: change(state.families[owner]) } };
}

function spend(f: FamilyState, amount: number): FamilyState {
  return { ...f, cash: f.cash - amount, thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent + amount } };
}

export function buyBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const price = blockPrice(block, data);
  const town = { ...state.town, blocks: state.town.blocks.map((b) => (b.id === blockId ? { ...b, owner } : b)) };
  return updateFamily({ ...state, town }, owner, (f) => {
    const paid = spend(f, price);
    return {
      ...paid,
      thisMonth: {
        ...paid.thisMonth,
        landBought: paid.thisMonth.landBought + price,
        boughtBlocks: [...paid.thisMonth.boughtBlocks, blockId],
      },
    };
  });
}

export function startBusiness(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
): GameState {
  const business = data.businesses.find((b) => b.id === type)!;
  const town = {
    ...state.town,
    blocks: state.town.blocks.map((b) =>
      b.id === blockId ? { ...b, business: { type, startedMonth: state.month } } : b,
    ),
  };
  return updateFamily({ ...state, town }, owner, (f) => {
    const paid = spend(f, business.buildCost);
    return {
      ...paid,
      businessValue: paid.businessValue + business.buildCost * data.land.businessValueShareOfBuildCost,
      thisMonth: {
        ...paid.thisMonth,
        trustOnBuild: paid.thisMonth.trustOnBuild + business.trustOnBuild,
        builtBlocks: [...paid.thisMonth.builtBlocks, blockId],
      },
    };
  });
}

export function recruit(state: GameState, owner: Owner, count: number, data: GameData): GameState {
  return updateFamily(state, owner, (f) => {
    const paid = spend(f, count * data.gangMembers.recruitCost);
    return {
      ...paid,
      gangMembers: paid.gangMembers + count,
      thisMonth: { ...paid.thisMonth, recruited: paid.thisMonth.recruited + count },
    };
  });
}

export function setFeeLevel(state: GameState, owner: Owner, level: FeeLevelId): GameState {
  return updateFamily(state, owner, (f) => ({ ...f, feeLevel: level }));
}

/** First bribe costs firstCost; each later one +50% on top of the last (2,000 → 3,000 → 4,500…). */
export function bribeCost(bribesSoFar: number, data: GameData): number {
  return data.bribe.firstCost * (1 + data.bribe.costIncreasePerBribe) ** bribesSoFar;
}

/** Pays now; Suspicion drops at month end (step 5). */
export function bribe(state: GameState, owner: Owner, data: GameData): GameState {
  return updateFamily(state, owner, (f) => {
    const paid = spend(f, bribeCost(f.bribesSoFar + f.thisMonth.bribes, data));
    return { ...paid, thisMonth: { ...paid.thisMonth, bribes: paid.thisMonth.bribes + 1 } };
  });
}
