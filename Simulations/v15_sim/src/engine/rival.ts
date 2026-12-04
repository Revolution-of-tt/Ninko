import { oppTurn, upcomingOffer, type OppProfile } from './opps';
// The rival family's turn (GDD v1.8 §10, rival.rules in game-data.json) — simulation copy.
//
// Same logic as the shipped rival when the profile is the default (rivalProfile(data)), plus
// v10 steps: staff businesses that are ready, convert businesses, and (for test bots only)
// sell land. A Profile lets the balance sims play other strategies through the same code.

import type { Business, BusinessId, GameData } from '../data';
import {
  bribeAction, buildAction, buyBlockAction, convertAction, sellAction, setFeeLevelAction, staffAction,
} from './actions';
import { isClosed, isOpen, isReady } from './blockRules';
import { fightRules, fightTurnAfter, fightTurnBefore, reguardAll, rivalFightProfile, type FightProfile } from './fights';
import { marketValue, salePrice } from './orders';
import { monthIncome, placeBase } from './income';
import type { GameState } from './state';
import type { Block, Owner } from './town';
import { rules } from './v10';
import { businessSuspicion, isActiveTownBlock, openBusinessBlocks } from './blockRules';

/** v14 sims: Suspicion gain per month from what is open now (businesses, Villages), before cooling and bribes. */
export function suspicionGainNow(s: GameState, who: Owner, data: GameData): number {
  const open = openBusinessBlocks(s.town, who, s.month, data);
  const vill = s.town.blocks.filter((b) => b.owner === who && b.zone === 'R' && isActiveTownBlock(b, s.month)).length;
  return open.reduce((a, b) => a + businessSuspicion(b, data), 0) + vill * rules(data).villageSuspicion;
}
/** v14 sims: Suspicion at the end of this month if nothing else changes. */
export function projectedSuspicion(s: GameState, who: Owner, data: GameData): number {
  const f = s.families[who];
  return f.suspicion + suspicionGainNow(s, who, data) - data.suspicion.cooldownPerMonth - f.thisMonth.bribes * data.bribe.suspicionRemoved;
}

export interface Profile {
  bribeAt: number;
  reserveMonths: number;
  skipGamblingBelowTrust: number;
  feeHighAt: number;
  feeLowAt: number;
  maxActions: number;
  /** Business choice: 'income' = highest income it can afford (rival). */
  buildPick: 'income' | 'stallFirst' | 'noGambling' | 'gamblingFirst';
  /** Most gambling dens it will own. */
  maxDens: number;
  /** Most entertainment venues it will own. */
  maxVenues: number;
  /** Which free blocks it buys: rival order, or only Empty spaces. */
  buyZones: 'all' | 'emptyOnly' | 'emptyThenShops' | 'villagesFirst' | 'shopsFirst' | 'bonusThenShops';
  /** Most blocks bought per month (99 = no limit). */
  buyPerMonth: number;
  /** Stop buying land from this month on (99 = never). */
  stopBuyingFrom: number;
  /** Don't start a business that would earn for fewer than this many months (0 = off). */
  buildMinMonths: number;
  convert: boolean;
  convertMinGain: number;
  convertMinMonths: number;
  convertWhen: 'beforeBuy' | 'afterBuy';
  /** Sell unbuilt Empty spaces when market value ≥ book × this (0 = never). */
  sellAtGain: number;
  /** Sell every unbuilt Empty space in the last month if market > book. */
  sellAllLastMonth: boolean;
  /** Last month: also sell built blocks when the sale beats book land + business value. */
  sellBuiltLastMonth?: boolean;
  /** Keep this many unbuilt Empty spaces unbuilt (speculation stock); 0 = build on all. */
  holdUnbuilt: number;
  /** Fee policy: 'rival' = High/Low by Trust; or fixed. */
  fees: 'rival' | 'L' | 'M' | 'H';
  /** v12 sims: never build a business earning less than this per month (0 = off). */
  minBuildIncome?: number;
  /** v12 sims: don't buy land while owning an unbuilt Empty space (save up instead). */
  buildBeforeBuy?: boolean;
  /** v13 sims: 'safe' = keep only what a Slow payday next month can't cover, + reserveMonths of salaries × shortfall margin (human-like). */
  reserveMode?: 'months' | 'safe';
  /** v13 sims: minBuildIncome applies only up to this month (0 = always). */
  minBuildIncomeUntil?: number;
  /** v13 sims: buy land before building. */
  buyFirst?: boolean;
  /** v13 sims: High fees in the last month (Trust loss can't matter any more). */
  endgameFees?: boolean;
  /** v13 sims: no gambling dens before this month. */
  densFrom?: number;
  /** v13 rival v2: don't build a smaller business now if a bigger one is affordable within this many months of net income (0 = off). */
  patience?: number;
  /** v13 rival v2: while saving for a bigger business, don't buy land either. */
  saveBlocksBuy?: boolean;
  /** v13 rival v2: adaptive posture. From month 4, when its Net Worth is behind/ahead of the other family by the given share, these habits replace the normal ones. */
  posture?: { behindAt: number; aheadAt: number; behind?: PostureMod; ahead?: PostureMod };
  /** v11 fights: fight behaviour (undefined = never fights). */
  fight?: FightProfile;
  /** v14 sims (Tata bot): also bribe when this month's projected Suspicion reaches raidAt − bribeMargin. */
  bribeProjected?: boolean;
  bribeMargin?: number;
  /** v14 sims (Tata bot): when Suspicion + 2 × the monthly gain reaches this, build only businesses that don't add Suspicion (restaurants). */
  calmAt?: number;
  /** v14 sims (rival fix): from this month, Shops blocks come first in the buying order. */
  shopsFrom?: number;
  /** v14 sims (rival fix): a Shops purchase must also keep this many extra months of salaries. */
  shopsExtraReserve?: number;
  /** v14 sims (Step 4): choose business AND space together by this block's real monthly income (bonus, grey block, stall street) minus salaries. */
  placeAware?: boolean;
  /** v14 sims: never build or convert into these types (e.g. ['stall'] = a "no stalls" style). */
  skipTypes?: BusinessId[];
  /** v15 Step 5: late-game opportunities (take / sell to raise cash / save ahead). */
  opp?: OppProfile;
}

export type PostureMod = Partial<Omit<Profile, 'fight' | 'posture'>> & { fight?: Partial<FightProfile> };

function nwOf(s: GameState, who: Owner, data: GameData): number {
  const f = s.families[who];
  let v = f.cash + f.landValue + f.businessValue + ((f as unknown as { contractsLeft?: number }).contractsLeft ?? 0);
  if (rules(data).landValuation !== 'book')
    for (const b of s.town.blocks) if (b.owner === who && b.zone === 'LOT' && b.bookValue !== undefined) v += marketValue(s, b.id, data) - b.bookValue;
  // v16 sim fix (switch simFixPostureNW, off by default): like the game, land bought this month counts at once (landValue only adds it at month end).
  if ((data as unknown as { simFixPostureNW?: boolean }).simFixPostureNW)
    for (const id of f.thisMonth.boughtBlocks) { const b = s.town.blocks.find((x) => x.id === id); if (b && b.owner === who && b.bookValue !== undefined) v += b.bookValue; }
  return v;
}

/** Posture for this month (null = normal). */
export function postureOf(s: GameState, who: Owner, p: Profile, data: GameData): 'behind' | 'ahead' | null {
  if (!p.posture || s.month < 4) return null;
  const opp: Owner = who === 'player' ? 'rival' : 'player';
  const mine = nwOf(s, who, data), theirs = nwOf(s, opp, data);
  const gap = (mine - theirs) / Math.max(1, theirs);
  return gap <= -p.posture.behindAt ? 'behind' : gap >= p.posture.aheadAt ? 'ahead' : null;
}

function threshold(data: GameData, priority: number): number {
  const rule = data.rival.rules.find((r) => r.priority === priority);
  if (!rule || rule.threshold === null) throw new Error(`rival.rules: priority ${priority} needs a threshold`);
  return rule.threshold;
}

export function rivalProfile(data: GameData): Profile {
  const r = rules(data);
  return {
    bribeAt: threshold(data, 1),
    reserveMonths: threshold(data, 2),
    skipGamblingBelowTrust: threshold(data, 4),
    feeHighAt: threshold(data, 6),
    feeLowAt: threshold(data, 7),
    maxActions: data.rival.maxActionsPerMonth,
    buildPick: 'income',
    maxDens: 99,
    maxVenues: 99,
    buyZones: 'all',
    buyPerMonth: 99,
    stopBuyingFrom: 99,
    buildMinMonths: r.rivalBuildMinMonths,
    convert: r.convert && r.rivalConvert,
    convertMinGain: r.rivalConvertMinGain,
    convertMinMonths: r.rivalConvertMinMonths,
    convertWhen: r.rivalConvertWhen,
    sellAtGain: 0,
    sellAllLastMonth: false,
    holdUnbuilt: 0,
    fees: 'rival',
    fight: fightRules(data).enabled ? rivalFightProfile(data) : undefined,
  };
}

const reserve = (s: GameState, who: Owner, p: Profile, data: GameData) => {
  const save = p.opp?.save ? upcomingOffer(s, who, p.opp.save, data) : null;
  return reserve0(s, who, p, data) + (save ? save.cost : 0);
};
const reserve0 = (s: GameState, who: Owner, p: Profile, data: GameData) => {
  const sal = s.families[who].gangMembers * data.gangMembers.salaryPerMonth;
  if (p.reserveMode === 'safe') {
    // v13: what next month's payday can't cover if it is a Slow month (+ a margin of reserveMonths × salaries).
    const inc = monthIncome(s, who, data);
    const slow = inc.fees + inc.rent + inc.businesses.reduce((a, b) => {
      const biz = data.businesses.find((x) => x.id === b.type)!;
      return a + (b.amount / b.demandMultiplier) * biz.slowMultiplier;
    }, 0);
    return Math.max(0, (1 + p.reserveMonths) * sal - slow * inc.trustMultiplier);
  }
  return p.reserveMonths * sal;
};
const keepsReserve = (after: GameState, who: Owner, p: Profile, data: GameData) =>
  after.families[who].cash >= reserve(after, who, p, data);

/** Months a business started now would earn before the game ends. */
function earningMonths(s: GameState, b: Business, extraDelay: number, data: GameData): number {
  const opens = s.month + extraDelay + b.buildMonths;
  return data.game.months - opens + 1;
}

function owned(s: GameState, who: Owner, type: BusinessId): number {
  return s.town.blocks.filter((b) => b.owner === who && b.business?.type === type).length;
}

const TIER: Record<string, number> = { stall: 0, rest: 0, bar: 1, ent: 2, gam: 3 };
/** v13 rule probes (apply to every bot): `tiers` = a business needs an OPEN business of the tier below (stall/restaurant → bar → venue → den). */
function tierOk(s: GameState, who: Owner, b: Business, data: GameData): boolean {
  const mode = (data as unknown as { tiers?: boolean | 'built' }).tiers; // true = needs an OPEN one · 'built' = a finished one counts even while closed or unstaffed
  if (!mode || TIER[b.id] === 0) return true;
  return s.town.blocks.some((x) => x.owner === who && x.business && (mode === 'built' ? isReady(x, s.month, data) : isOpen(x, s.month, data)) && TIER[x.business.type] >= TIER[b.id] - 1);
}

function businessChoices(s: GameState, who: Owner, p: Profile, data: GameData, extraDelay = 0): Business[] {
  const lowTrust = s.families[who].trust < p.skipGamblingBelowTrust;
  let list = [...data.businesses]
    .filter((b) => !(lowTrust && b.id === 'gam'))
    .filter((b) => s.month + extraDelay >= (((data as unknown as { unlock?: Record<string, number> }).unlock ?? {})[b.id] ?? 0)) // v13: business types locked until month N (start of building)
    .filter((b) => tierOk(s, who, b, data))
    .filter((b) => !(b.id === 'gam' && owned(s, who, 'gam') >= p.maxDens))
    .filter((b) => !(b.id === 'gam' && p.densFrom && s.month < p.densFrom))
    .filter((b) => !(b.id === 'ent' && owned(s, who, 'ent') >= p.maxVenues))
    .filter((b) => p.buildMinMonths <= 0 || earningMonths(s, b, extraDelay, data) >= p.buildMinMonths)
    .sort((a, b) => b.incomePerMonth - a.incomePerMonth);
  if (p.buildPick === 'noGambling') list = list.filter((b) => b.id !== 'gam');
  if (p.skipTypes) list = list.filter((b) => !p.skipTypes!.includes(b.id));
  if (p.minBuildIncome && (!p.minBuildIncomeUntil || s.month <= p.minBuildIncomeUntil)) list = list.filter((b) => b.incomePerMonth >= p.minBuildIncome!);
  if (p.buildPick === 'stallFirst') list = list.filter((b) => b.id === 'stall');
  if (p.calmAt && s.families[who].suspicion + 2 * suspicionGainNow(s, who, data) >= p.calmAt) list = list.filter((b) => b.suspicionPerMonth <= 0);
  return list;
}

function tryBribe(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  const due = p.bribeProjected && projectedSuspicion(s, who, data) >= data.suspicion.raidAt - (p.bribeMargin ?? 0);
  if (s.families[who].suspicion < p.bribeAt && !due) return null;
  const r = bribeAction(s, who, data);
  return r.ok ? r.state : null;
}

function emptySpaces(s: GameState, who: Owner): Block[] {
  return s.town.blocks
    .filter((b) => b.owner === who && b.zone === 'LOT' && !b.business)
    .sort((a, b) => Number(b.bonus) - Number(a.bonus) || Number(a.watched) - Number(b.watched));
}

/** v13: is it saving for a bigger business than it can afford now? */
function isSaving(s: GameState, who: Owner, p: Profile, data: GameData): boolean {
  if (!p.patience) return false;
  const spaces = emptySpaces(s, who);
  if (spaces.length <= p.holdUnbuilt) return false;
  const f = s.families[who];
  const net = monthIncome(s, who, data).total - f.gangMembers * data.gangMembers.salaryPerMonth;
  const hire = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;
  for (const business of businessChoices(s, who, p, data)) {
    const r = buildAction(s, who, spaces[0].id, business.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return false; // the best one it wants is affordable now
    const need = business.buildCost + business.gangMembers * hire + reserve(s, who, p, data);
    if (earningMonths(s, business, p.patience, data) >= Math.max(p.buildMinMonths, 3) && f.cash + p.patience * Math.max(0, net) >= need) return true;
  }
  return false;
}

/** v14 sims: monthly income of `type` on `block` (Normal demand, before Shops and Trust) minus its salaries. */
function placeNet(s: GameState, who: Owner, block: Block, type: BusinessId, data: GameData): number {
  const b = data.businesses.find((x) => x.id === type)!;
  return placeBase(s.town, who, block, type, data, s.month) * (block.bonus ? data.bonusSpace.incomeMultiplier : 1) - b.gangMembers * data.gangMembers.salaryPerMonth;
}
function tryBuildPlaced(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  const spaces = emptySpaces(s, who);
  if (spaces.length <= p.holdUnbuilt) return null;
  if (isSaving(s, who, p, data)) return null;
  const minInc = p.minBuildIncome && (!p.minBuildIncomeUntil || s.month <= p.minBuildIncomeUntil) ? p.minBuildIncome : 0;
  const choices = businessChoices(s, who, { ...p, minBuildIncome: 0 }, data);
  const pairs: { blk: Block; biz: Business; net: number }[] = [];
  for (const blk of spaces) for (const biz of choices) {
    const net = placeNet(s, who, blk, biz.id, data);
    if (net + biz.gangMembers * data.gangMembers.salaryPerMonth < minInc) continue;
    pairs.push({ blk, biz, net });
  }
  pairs.sort((a, b) => b.net - a.net);
  for (const { blk, biz } of pairs) {
    const r = buildAction(s, who, blk.id, biz.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

function tryBuild(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  if (p.placeAware) return tryBuildPlaced(s, who, p, data);
  const spaces = emptySpaces(s, who);
  if (spaces.length <= p.holdUnbuilt) return null;
  if (isSaving(s, who, p, data)) return null;
  for (const business of businessChoices(s, who, p, data)) {
    const r = buildAction(s, who, spaces[0].id, business.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

function buyOrder(block: Block, p: Profile, month = 0): number {
  if (p.shopsFrom && month >= p.shopsFrom && block.zone === 'SHO') return -1;
  if (p.buyZones === 'bonusThenShops') return block.zone === 'LOT' ? (block.bonus ? 0 : block.watched ? 3 : 2) : block.zone === 'SHO' ? 1 : 9;
  if (p.buyZones === 'villagesFirst') return block.zone === 'R' ? 0 : block.zone === 'SHO' ? 1 : block.zone === 'LOT' ? (block.bonus ? 2 : block.watched ? 4 : 3) : 9;
  if (p.buyZones === 'shopsFirst') return block.zone === 'SHO' ? 0 : block.zone === 'R' ? 1 : block.zone === 'LOT' ? (block.bonus ? 2 : block.watched ? 4 : 3) : 9;
  if (block.zone === 'LOT') return block.bonus ? 0 : block.watched ? 2 : 1;
  if (p.buyZones === 'emptyOnly') return 9;
  if (block.zone === 'SHO') return 3;
  if (p.buyZones === 'emptyThenShops') return 9;
  if (block.zone === 'R') return 4;
  return 9;
}

function tryBuy(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  if (s.month >= p.stopBuyingFrom) return null;
  if (s.families[who].thisMonth.boughtBlocks.length >= p.buyPerMonth) return null;
  const cap = (data as unknown as { landCap?: { until: number; perMonth: number } }).landCap; // v13 rule probe: land bought per month early on
  if (cap && s.month <= cap.until && s.families[who].thisMonth.boughtBlocks.length >= cap.perMonth) return null;
  if (p.buildBeforeBuy && emptySpaces(s, who).length > 0) return null;
  if (p.saveBlocksBuy && isSaving(s, who, p, data)) return null;
  const candidates = s.town.blocks
    .filter((b) => b.owner === null && buyOrder(b, p, s.month) < 9)
    .sort((a, b) => buyOrder(a, p, s.month) - buyOrder(b, p, s.month));
  for (const block of candidates) {
    const r = buyBlockAction(s, who, block.id, data, { hireMissing: true });
    const extra = block.zone === 'SHO' && p.shopsExtraReserve ? p.shopsExtraReserve * r.state?.families?.[who]?.gangMembers * data.gangMembers.salaryPerMonth : 0;
    if (r.ok && keepsReserve(r.state, who, p, data) && r.state.families[who].cash - extra >= reserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

/** v10: convert the lowest-earning business into the best affordable one that earns ≥ gain×. */
function tryConvert(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  if (!p.convert || !rules(data).convert) return null;
  const delay = rules(data).demolishMonths;
  const mine = s.town.blocks
    .filter((b) => b.owner === who && b.business && isReady(b, s.month, data))
    .map((b) => ({ b, biz: data.businesses.find((x) => x.id === b.business!.type)! }))
    .sort((a, c) => a.biz.incomePerMonth - c.biz.incomePerMonth || Number(c.b.bonus) - Number(a.b.bonus));
  const pick = { ...p, buildPick: p.buildPick === 'stallFirst' ? ('income' as const) : p.buildPick };
  for (const { b, biz } of mine) {
    for (const target of businessChoices(s, who, pick, data, delay)) {
      if (p.placeAware ? placeNet(s, who, b, target.id, data) < placeNet(s, who, b, biz.id, data) * p.convertMinGain : target.incomePerMonth < biz.incomePerMonth * p.convertMinGain) continue;
      if (earningMonths(s, target, delay, data) < p.convertMinMonths) continue;
      const r = convertAction(s, who, b.id, target.id, data, { hireMissing: true });
      if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
    }
  }
  return null;
}

/** v10 staffOnOpen: staff every ready business it can afford (free action, before anything else). */
function tryStaff(s: GameState, who: Owner, data: GameData): GameState | null {
  if (!rules(data).staffOnOpen) return null;
  for (const b of s.town.blocks) {
    if (b.owner !== who || !b.business || b.business.staffed || !isReady(b, s.month, data) || isClosed(b, s.month)) continue;
    const r = staffAction(s, who, b.id, data, { hireMissing: true });
    if (r.ok) return r.state;
  }
  return null;
}

/** Test bots only (the rival never sells). */
function trySell(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  if (!rules(data).sell) return null;
  const last = s.month === data.game.months;
  if (p.sellAtGain <= 0 && !((p.sellAllLastMonth || p.sellBuiltLastMonth) && last)) return null;
  if (p.sellBuiltLastMonth && last) {
    for (const b of s.town.blocks) {
      if (b.owner !== who || b.zone !== 'LOT' || !b.business || b.bookValue === undefined) continue;
      const biz = data.businesses.find((x) => x.id === b.business!.type)!;
      if (salePrice(s, b.id, data) <= b.bookValue + biz.buildCost * data.land.businessValueShareOfBuildCost) continue;
      const r = sellAction(s, who, b.id, data);
      if (r.ok) return r.state;
    }
  }
  for (const b of s.town.blocks) {
    if (b.owner !== who || b.zone !== 'LOT' || b.business || b.bookValue === undefined) continue;
    const mv = marketValue(s, b.id, data);
    const hit = (p.sellAtGain > 0 && mv >= b.bookValue * p.sellAtGain) || (p.sellAllLastMonth && last && mv > b.bookValue);
    if (!hit) continue;
    const r = sellAction(s, who, b.id, data);
    if (r.ok) return r.state;
  }
  return null;
}

function tryFees(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  const f = s.families[who];
  let level: 'L' | 'M' | 'H' | null;
  if (p.fees === 'rival') level = f.trust >= p.feeHighAt ? 'H' : f.trust <= p.feeLowAt ? 'L' : null;
  else level = p.fees;
  if (p.endgameFees && s.month === data.game.months) level = 'H';
  if (!level || level === f.feeLevel) return null;
  const r = setFeeLevelAction(s, who, level, data);
  return r.ok ? r.state : null;
}

function nextStep(s: GameState, who: Owner, p: Profile, data: GameData, actionsLeft: boolean) {
  const staffed = tryStaff(s, who, data);
  if (staffed) return { state: staffed, isAction: false };
  const sold = trySell(s, who, p, data);
  if (sold) return { state: sold, isAction: true };
  if (actionsLeft) {
    const bribed = tryBribe(s, who, p, data);
    if (bribed) return { state: bribed, isAction: true };
  }
  if (s.families[who].cash < reserve(s, who, p, data)) return null;
  if (actionsLeft) {
    const next =
      (p.buyFirst ? tryBuy(s, who, p, data) : null) ??
      tryBuild(s, who, p, data) ??
      (p.convertWhen === 'beforeBuy' ? tryConvert(s, who, p, data) : null) ??
      tryBuy(s, who, p, data) ??
      (p.convertWhen === 'afterBuy' ? tryConvert(s, who, p, data) : null);
    if (next) return { state: next, isAction: true };
  }
  const fees = tryFees(s, who, p, data);
  return fees ? { state: fees, isAction: false } : null;
}

/** Simulation only: per-family profile overrides (used for 'noisy' mirror matches). */
export const profileOverride: Partial<Record<Owner, Profile>> = {};

export function ruleBasedTurn(state: GameState, who: Owner, data: GameData, profile?: Profile): GameState {
  if (state.over || state.families[who].lost) return state;
  let p = profile ?? profileOverride[who] ?? rivalProfile(data);
  const pos = postureOf(state, who, p, data);
  if (pos && p.posture![pos]) { const m = p.posture![pos]!; p = { ...p, ...m, fight: p.fight ? { ...p.fight, ...(m.fight ?? {}) } as FightProfile : p.fight }; }
  let s = state;
  const fights = fightRules(data).enabled;
  if (fights) {
    s = reguardAll(s, who, data);
    for (let g = 0; g < 50; g++) { const st = tryStaff(s, who, data); if (!st) break; s = st; }
    if (p.fight) s = fightTurnBefore(s, who, p.fight, data);
  }
  s = oppTurn(s, who, p.opp, data);
  let actions = 0;
  for (let guard = 0; guard < 500; guard++) {
    const step = nextStep(s, who, p, data, actions < p.maxActions);
    if (!step) break;
    s = step.state;
    if (step.isAction) actions++;
  }
  if (fights && p.fight) s = fightTurnAfter(s, who, p.fight, data);
  return s;
}

export function rivalTurn(state: GameState, data: GameData): GameState {
  return ruleBasedTurn(state, 'rival', data);
}
