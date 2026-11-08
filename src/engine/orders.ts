// Inner "just do it" moves: each pays at once and is written to the month's log.
// No checks here. Game code must call the checked versions in actions.ts.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { blockPrice } from './blockRules';
import type { FamilyState, GameState } from './state';
import type { Owner, Town } from './town';

function updateFamily(state: GameState, owner: Owner, change: (f: FamilyState) => FamilyState): GameState {
  return { ...state, families: { ...state.families, [owner]: change(state.families[owner]) } };
}

/** Pays `amount` and adds `entry` to the log. */
function pay(f: FamilyState, amount: number, entry: LogEntry): FamilyState {
  return {
    ...f,
    cash: f.cash - amount,
    thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent + amount, log: [...f.thisMonth.log, entry] },
  };
}

function editBlock(town: Town, blockId: string, change: Partial<Town['blocks'][number]>): Town {
  return { ...town, blocks: town.blocks.map((b) => (b.id === blockId ? { ...b, ...change } : b)) };
}

export function buyBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const price = blockPrice(block, data, state);
  const town = editBlock(state.town, blockId, { owner });
  return updateFamily({ ...state, town, blocksSold: state.blocksSold + 1 }, owner, (f) => {
    const paid = pay(f, price, { kind: 'buy', blockId, cost: price });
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
  const town = editBlock(state.town, blockId, { business: { type, startedMonth: state.month } });
  return updateFamily({ ...state, town }, owner, (f) => {
    const paid = pay(f, business.buildCost, { kind: 'build', blockId, business: type, cost: business.buildCost });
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
  const cost = count * data.gangMembers.recruitCost;
  return updateFamily(state, owner, (f) => {
    const paid = pay(f, cost, { kind: 'recruit', count, cost });
    return {
      ...paid,
      gangMembers: paid.gangMembers + count,
      thisMonth: { ...paid.thisMonth, recruited: paid.thisMonth.recruited + count },
    };
  });
}

/** Changing the level again this month replaces the earlier log line. Same level = no change. */
export function setFeeLevel(state: GameState, owner: Owner, level: FeeLevelId): GameState {
  return updateFamily(state, owner, (f) => {
    if (f.feeLevel === level) return f;
    const log = f.thisMonth.log.filter((e) => e.kind !== 'fee');
    return { ...f, feeLevel: level, thisMonth: { ...f.thisMonth, log: [...log, { kind: 'fee', level }] } };
  });
}

/** First bribe costs firstCost; each later one +50% on top of the last (2,000 → 3,000 → 4,500…). */
export function bribeCost(bribesSoFar: number, data: GameData): number {
  return data.bribe.firstCost * (1 + data.bribe.costIncreasePerBribe) ** bribesSoFar;
}

/** Pays now; Suspicion drops at month end (step 5). */
export function bribe(state: GameState, owner: Owner, data: GameData): GameState {
  return updateFamily(state, owner, (f) => {
    const cost = bribeCost(f.bribesSoFar + f.thisMonth.bribes, data);
    const paid = pay(f, cost, { kind: 'bribe', cost });
    return { ...paid, thisMonth: { ...paid.thisMonth, bribes: paid.thisMonth.bribes + 1 } };
  });
}
