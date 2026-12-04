// Inner "just do it" moves: each pays at once and is written to the month's log.
// No checks here. Game code must call the checked versions in actions.ts.

import type { Business, BusinessId, FeeLevelId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { blockPrice, businessData } from './blockRules';
import { salePrice } from './landValue';
import { paydayDue, syncPayday } from './payday';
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

/** A Village or Shops block pays its first income the moment it's bought. */
export function buyBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const price = blockPrice(block, data, state);
  const town = editBlock(state.town, blockId, { owner, bought: { bookValue: price, month: state.month } });
  const bought = updateFamily({ ...state, town, netBlocksBought: state.netBlocksBought + 1 }, owner, (f) => {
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

/** Puts a business on the block: pays `cost`, writes `entry`, and swaps `valueOut` of business value for the new one's. */
function placeBusiness(
  state: GameState,
  owner: Owner,
  blockId: string,
  business: Business,
  data: GameData,
  place: { delay: number; cost: number; entry: LogEntry; valueOut: number },
): GameState {
  const startedMonth = state.month + place.delay;
  // Building hires nobody, except a business that opens at once (Street stall): that's staffed in the same move.
  const opensNow = state.month >= startedMonth + business.buildMonths;
  const staffed = !data.staffing.onOpening || opensNow;
  const town = editBlock(state.town, blockId, { business: { type: business.id, startedMonth, staffed } });
  const built = updateFamily({ ...state, town }, owner, (f) => {
    const paid = pay(f, place.cost, place.entry);
    return {
      ...paid,
      businessValue: paid.businessValue - place.valueOut + business.buildCost * data.land.businessValueShareOfBuildCost,
      thisMonth: {
        ...paid.thisMonth,
        trustOnBuild: paid.thisMonth.trustOnBuild + business.trustOnBuild,
        builtBlocks: [...paid.thisMonth.builtBlocks, blockId],
      },
    };
  });
  return syncPayday(built, owner, data);
}

/** A business that opens the same month (Street stall) pays its first income the moment it's built. */
export function startBusiness(
  state: GameState,
  owner: Owner,
  blockId: string,
  type: BusinessId,
  data: GameData,
): GameState {
  const business = data.businesses.find((b) => b.id === type)!;
  const entry: LogEntry = { kind: 'build', blockId, business: type, cost: business.buildCost };
  return placeBusiness(state, owner, blockId, business, data, { delay: 0, cost: business.buildCost, entry, valueOut: 0 });
}

/** Income this month that would disappear with `after` is kept, so the next payday recalculation can't take it back. */
function keepPaidIncome(before: GameState, after: GameState, owner: Owner, data: GameData): GameState {
  if (!before.families[owner].payday) return after;
  const lost = paydayDue(before, owner, data).income - paydayDue(after, owner, data).income;
  if (lost <= 0) return after;
  return updateFamily(after, owner, (f) => ({ ...f, thisMonth: { ...f.thisMonth, keptIncome: f.thisMonth.keptIncome + lost } }));
}

/** Sells an owned Empty space (price rule: landValue.ts). A business on it is lost; its staff become free. */
export function sellBlock(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const price = salePrice(block, state, data);
  const business = businessData(block, data);
  const paidThisMonth = block.bought?.month === state.month ? block.bought.bookValue : 0;
  const town = editBlock(state.town, blockId, { owner: null, business: null, bought: null });
  const after = updateFamily({ ...state, town, netBlocksBought: state.netBlocksBought - 1 }, owner, (f) => ({
    ...f,
    cash: f.cash + price,
    businessValue: f.businessValue - (business ? business.buildCost * data.land.businessValueShareOfBuildCost : 0),
    thisMonth: {
      ...f.thisMonth,
      landBought: f.thisMonth.landBought - paidThisMonth,
      boughtBlocks: f.thisMonth.boughtBlocks.filter((id) => id !== blockId),
      soldBlocks: [...f.thisMonth.soldBlocks, blockId],
      log: [...f.thisMonth.log, { kind: 'sell', blockId, price, businessLost: business?.id ?? null }],
    },
  }));
  return syncPayday(keepPaidIncome(state, after, owner, data), owner, data);
}

/** The old business goes; pay demolition + the new build cost; the new one starts after demolishMonths. */
export function convertBusiness(state: GameState, owner: Owner, blockId: string, type: BusinessId, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const old = businessData(block, data)!;
  const business = data.businesses.find((b) => b.id === type)!;
  const cost = old.buildCost * data.converting.demolishFeeShareOfOldBuildCost + business.buildCost;
  const cleared = { ...state, town: editBlock(state.town, blockId, { business: null }) };
  return placeBusiness(keepPaidIncome(state, cleared, owner, data), owner, blockId, business, data, {
    delay: data.converting.demolishMonths,
    cost,
    entry: { kind: 'convert', blockId, from: old.id, to: type, cost },
    valueOut: old.buildCost * data.land.businessValueShareOfBuildCost,
  });
}

/** Assigns the business's gang members: it opens at once and pays this month's income. */
export function staffBusiness(state: GameState, owner: Owner, blockId: string, data: GameData): GameState {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const town = editBlock(state.town, blockId, { business: { ...block.business!, staffed: true } });
  const staffed = updateFamily({ ...state, town }, owner, (f) => ({
    ...f,
    thisMonth: { ...f.thisMonth, log: [...f.thisMonth.log, { kind: 'staff', blockId, business: block.business!.type }] },
  }));
  return syncPayday(staffed, owner, data);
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
