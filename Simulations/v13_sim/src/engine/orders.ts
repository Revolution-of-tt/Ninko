// Inner "just do it" moves: each pays at once and is written to the month's log.
// No checks here. Game code must call the checked versions in actions.ts.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { blockPrice } from './blockRules';
import { syncPayday } from './payday';
import type { FamilyState, GameState } from './state';
import type { Owner, Town } from './town';
import { rules } from './v10';
import { paydayDue } from './payday';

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

/** A Village or Shops block pays its first income the moment it's bought. */
export function buyBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const price = blockPrice(block, data, state);
  const town = editBlock(state.town, blockId, { owner, bookValue: price, boughtMonth: state.month });
  const landIndex = state.soloEconomy ? state.landIndex : state.landIndex * (1 + data.land.priceRisePerBlockSold);
  const bought = updateFamily({ ...state, town, blocksSold: state.blocksSold + 1, landIndex }, owner, (f) => {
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
  return syncPayday(bought, owner, data);
}

/** A business that opens the same month (Street stall) pays its first income the moment it's built. */
export function startBusiness(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
  startOffset = 0,
): GameState {
  const business = data.businesses.find((b) => b.id === type)!;
  const staffed = !rules(data).staffOnOpen;
  const town = editBlock(state.town, blockId, { business: { type, startedMonth: state.month + startOffset, staffed } });
  const built = updateFamily({ ...state, town }, owner, (f) => {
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
  return syncPayday(built, owner, data);
}

/** New recruits pay their first salary when hired (through the payday). */
export function recruit(state: GameState, owner: Owner, count: number, data: GameData): GameState {
  const cost = count * data.gangMembers.recruitCost;
  const hired = updateFamily(state, owner, (f) => {
    const paid = pay(f, cost, { kind: 'recruit', count, cost });
    return {
      ...paid,
      gangMembers: paid.gangMembers + count,
      thisMonth: { ...paid.thisMonth, recruited: paid.thisMonth.recruited + count },
    };
  });
  return syncPayday(hired, owner, data);
}

/** This month's salary comes back through the payday; the recruit cost does not. */
export function dismiss(state: GameState, owner: Owner, count: number, data: GameData): GameState {
  const gone = updateFamily(state, owner, (f) => ({
    ...f,
    gangMembers: f.gangMembers - count,
    thisMonth: { ...f.thisMonth, log: [...f.thisMonth.log, { kind: 'dismiss', count }] },
  }));
  return syncPayday(gone, owner, data);
}

/** Changing the level again this month replaces the earlier log line. Same level = no change. */
export function setFeeLevel(state: GameState, owner: Owner, level: FeeLevelId, data: GameData): GameState {
  const changed = updateFamily(state, owner, (f) => {
    if (f.feeLevel === level) return f;
    const log = f.thisMonth.log.filter((e) => e.kind !== 'fee');
    return { ...f, feeLevel: level, thisMonth: { ...f.thisMonth, log: [...log, { kind: 'fee', level }] } };
  });
  return syncPayday(changed, owner, data);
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

// ---------------------------------------------------------------------------------------------
// v10 moves (simulation copy). Income already paid this month for a business that goes away
// is kept (thisMonth.keptIncome), so selling/converting never takes back money already paid.

function keepPaidIncome(before: GameState, after: GameState, owner: Owner, data: GameData): GameState {
  const f = after.families[owner];
  if (!f.payday) return after;
  const lost = paydayDue(before, owner, data).income - paydayDue(after, owner, data).income;
  if (lost <= 0) return after;
  return updateFamily(after, owner, (x) => ({ ...x, thisMonth: { ...x.thisMonth, keptIncome: x.thisMonth.keptIncome + lost } }));
}

/** Sale price of an owned Empty space right now, AFTER the market drop this sale causes. */
/** Land index after one sale. */
export function indexAfterSale(state: GameState, data: GameData): number {
  const r = rules(data);
  return r.sellDropMatchesBoom ? state.landIndex / (1 + data.land.priceRisePerBlockSold) : state.landIndex * (1 - r.sellMarketDrop);
}

export function salePrice(state: GameState, blockId: string, data: GameData): number {
  const r = rules(data);
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const dropped = { ...state, landIndex: indexAfterSale(state, data) };
  return blockPrice({ ...block, owner: null }, data, dropped) * (1 - r.sellAgentFee);
}

/** Value of an owned Empty space at market (no drop; after the agent fee). */
export function marketValue(state: GameState, blockId: string, data: GameData): number {
  const r = rules(data);
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  return blockPrice({ ...block, owner: null }, data, state) * (1 - r.sellAgentFee);
}

export function sellBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const r = rules(data);
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  // R2 fix 1: sold in the month it was bought = price paid − agent fee.
  const price = block.boughtMonth === state.month && block.bookValue !== undefined ? block.bookValue * (1 - r.sellAgentFee) : salePrice(state, blockId, data);
  const business = block.business ? data.businesses.find((b) => b.id === block.business!.type)! : null;
  const book = block.bookValue ?? 0;
  const sameMonth = block.boughtMonth === state.month;
  const town = editBlock(state.town, blockId, { owner: null, business: null, bookValue: undefined, boughtMonth: undefined });
  let after: GameState = { ...state, town, blocksSold: state.blocksSold - 1, landIndex: indexAfterSale(state, data) };
  after = updateFamily(after, owner, (f) => ({
    ...f,
    cash: f.cash + price,
    landValue: sameMonth ? f.landValue : f.landValue - book,
    businessValue: business ? f.businessValue - business.buildCost * data.land.businessValueShareOfBuildCost : f.businessValue,
    thisMonth: {
      ...f.thisMonth,
      landBought: sameMonth ? f.thisMonth.landBought - book : f.thisMonth.landBought,
      soldBlocks: [...(f.thisMonth.soldBlocks ?? []), blockId],
      log: [...f.thisMonth.log, { kind: 'sell', blockId, price }],
    },
  }));
  after = keepPaidIncome(state, after, owner, data);
  return syncPayday(after, owner, data);
}

/** Old business goes; pay demolition + the new build; new one starts after demolishMonths. */
export function convertBusiness(state: GameState, owner: Owner, blockId: string, type: BusinessId, data: GameData): GameState {
  const r = rules(data);
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const old = data.businesses.find((b) => b.id === block.business!.type)!;
  const fee = old.buildCost * r.demolishFeeShare;
  let s = editBlock(state.town, blockId, { business: null }) as unknown as Town;
  let after: GameState = { ...state, town: s };
  after = updateFamily(after, owner, (f) => {
    const paid = pay(f, fee, { kind: 'convert', blockId, from: old.id, to: type, fee });
    return {
      ...paid,
      businessValue: paid.businessValue - old.buildCost * data.land.businessValueShareOfBuildCost,
      thisMonth: { ...paid.thisMonth, converts: (paid.thisMonth.converts ?? 0) + 1 },
    };
  });
  after = keepPaidIncome(state, after, owner, data);
  after = syncPayday(after, owner, data);
  return startBusiness(after, owner, blockId, type, data, r.demolishMonths);
}

/** Assign the business's staff (v10 staffOnOpen). Hiring is done by the checked action. */
export function staffBusiness(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const town = editBlock(state.town, blockId, { business: { ...block.business!, staffed: true } });
  return syncPayday({ ...state, town }, owner, data);
}
