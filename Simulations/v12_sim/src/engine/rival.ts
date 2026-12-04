// The rival family's turn (GDD v1.8 §10, rival.rules in game-data.json) — simulation copy.
//
// Same logic as the shipped rival when the profile is the default (rivalProfile(data)), plus
// v10 steps: staff businesses that are ready, convert businesses, and (for test bots only)
// sell land. A Profile lets the balance sims play other strategies through the same code.

import type { Business, BusinessId, GameData } from '../data';
import {
  bribeAction, buildAction, buyBlockAction, convertAction, sellAction, setFeeLevelAction, staffAction,
} from './actions';
import { isClosed, isReady } from './blockRules';
import { fightRules, fightTurnAfter, fightTurnBefore, reguardAll, rivalFightProfile, type FightProfile } from './fights';
import { marketValue, salePrice } from './orders';
import type { GameState } from './state';
import type { Block, Owner } from './town';
import { rules } from './v10';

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
  buyZones: 'all' | 'emptyOnly' | 'emptyThenShops' | 'villagesFirst' | 'shopsFirst';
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
  /** v11 fights: fight behaviour (undefined = never fights). */
  fight?: FightProfile;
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

const reserve = (s: GameState, who: Owner, p: Profile, data: GameData) =>
  p.reserveMonths * s.families[who].gangMembers * data.gangMembers.salaryPerMonth;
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

function businessChoices(s: GameState, who: Owner, p: Profile, data: GameData, extraDelay = 0): Business[] {
  const lowTrust = s.families[who].trust < p.skipGamblingBelowTrust;
  let list = [...data.businesses]
    .filter((b) => !(lowTrust && b.id === 'gam'))
    .filter((b) => !(b.id === 'gam' && owned(s, who, 'gam') >= p.maxDens))
    .filter((b) => !(b.id === 'ent' && owned(s, who, 'ent') >= p.maxVenues))
    .filter((b) => p.buildMinMonths <= 0 || earningMonths(s, b, extraDelay, data) >= p.buildMinMonths)
    .sort((a, b) => b.incomePerMonth - a.incomePerMonth);
  if (p.buildPick === 'noGambling') list = list.filter((b) => b.id !== 'gam');
  if (p.minBuildIncome) list = list.filter((b) => b.incomePerMonth >= p.minBuildIncome!);
  if (p.buildPick === 'stallFirst') list = list.filter((b) => b.id === 'stall');
  return list;
}

function tryBribe(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  if (s.families[who].suspicion < p.bribeAt) return null;
  const r = bribeAction(s, who, data);
  return r.ok ? r.state : null;
}

function emptySpaces(s: GameState, who: Owner): Block[] {
  return s.town.blocks
    .filter((b) => b.owner === who && b.zone === 'LOT' && !b.business)
    .sort((a, b) => Number(b.bonus) - Number(a.bonus) || Number(a.watched) - Number(b.watched));
}

function tryBuild(s: GameState, who: Owner, p: Profile, data: GameData): GameState | null {
  const spaces = emptySpaces(s, who);
  if (spaces.length <= p.holdUnbuilt) return null;
  for (const business of businessChoices(s, who, p, data)) {
    const r = buildAction(s, who, spaces[0].id, business.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

function buyOrder(block: Block, p: Profile): number {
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
  if (p.buildBeforeBuy && emptySpaces(s, who).length > 0) return null;
  const candidates = s.town.blocks
    .filter((b) => b.owner === null && buyOrder(b, p) < 9)
    .sort((a, b) => buyOrder(a, p) - buyOrder(b, p));
  for (const block of candidates) {
    const r = buyBlockAction(s, who, block.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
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
      if (target.incomePerMonth < biz.incomePerMonth * p.convertMinGain) continue;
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
  const p = profile ?? profileOverride[who] ?? rivalProfile(data);
  let s = state;
  const fights = fightRules(data).enabled;
  if (fights) {
    s = reguardAll(s, who, data);
    for (let g = 0; g < 50; g++) { const st = tryStaff(s, who, data); if (!st) break; s = st; }
    if (p.fight) s = fightTurnBefore(s, who, p.fight, data);
  }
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
