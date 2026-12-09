// The rival family's turn (GDD v3.1 §10 and §10.1, rival.rules, rival.v10 and rivalTiers in game-data.json).
//
// It plays a profile (rivalProfile.ts): tier 1 = today's rival, higher tiers change habits only.
// It staffs every ready business first (free), then re-reads the rule list from the top after
// every action and keeps going while a rule applies and it can afford it, up to maxActions
// (99 = no limit). Actions = buy, build, convert, bribe. Hiring and fee changes are free.
// It never sells. With fights on (Stage 2) it also fights, keeps a war chest and may dismiss
// free gang members above it (fights/rivalFights.ts).
// Every move goes through the same checked actions as the player, so it can't break a rule.
// No randomness: ties go to the first block in grid order.
//
// `ruleBasedTurn` lets either family play by these rules (the balance report's player plays tier 1).

import type { Business, BusinessId, GameData } from '../data';
import { bribeAction, buildAction, buyBlockAction, setFeeLevelAction } from './actions';
import { isClosed, isReady, isUnlocked, needsStaff } from './blockRules';
import { fightStepAfter, fightStepBefore, reguardAll } from './fights/rivalFights';
import { monthIncome } from './income';
import { convertAction, staffAction } from './landActions';
import { placeNet, placements } from './rivalPlacement';
import { profileFor, profileThisMonth, type RivalProfile } from './rivalProfile';
import type { GameState } from './state';
import type { Block, Owner } from './town';

/**
 * Cash it keeps (rule 2). 'months': reserveMonths × salaries. 'safe': what next month's payday can't
 * cover if it is Slow, plus a margin: max(0, (1 + reserveMonths) × salaries − slow income).
 */
export function rivalReserve(state: GameState, who: Owner, p: RivalProfile, data: GameData): number {
  const salaries = state.families[who].gangMembers * data.gangMembers.salaryPerMonth;
  if (p.reserveMode !== 'safe') return p.reserveMonths * salaries;
  const inc = monthIncome(state, who, data);
  const slowBusinesses = inc.businesses.reduce((sum, b) => {
    const biz = data.businesses.find((x) => x.id === b.type)!;
    return sum + (b.amount / b.demandMultiplier) * biz.slowMultiplier;
  }, 0);
  const slow = (inc.fees + inc.rent + slowBusinesses) * inc.trustMultiplier;
  return Math.max(0, (1 + p.reserveMonths) * salaries - slow);
}

/** A buy, build or convert is affordable if the cash left afterwards is at or above the reserve. */
function keepsReserve(after: GameState, who: Owner, p: RivalProfile, data: GameData): boolean {
  return after.families[who].cash >= rivalReserve(after, who, p, data);
}

// Start of its turn (free): staff the next ready business it can afford.
function tryStaff(state: GameState, who: Owner, data: GameData): GameState | null {
  if (!data.rival.v10.staffFirst) return null;
  for (const b of state.town.blocks) {
    // A business closed by an attack is restaffed when it reopens (Stage 2).
    if (b.owner !== who || !needsStaff(b, state.month, data) || isClosed(b, state.month)) continue;
    const r = staffAction(state, who, b.id, data, { hireMissing: true });
    if (r.ok) return r.state;
  }
  return null;
}

// Rule 1: Suspicion ≥ bribeAt and it has enough cash for the bribe.
function tryBribe(state: GameState, who: Owner, p: RivalProfile, data: GameData): GameState | null {
  if (state.families[who].suspicion < p.bribeAt) return null;
  const r = bribeAction(state, who, data);
  return r.ok ? r.state : null;
}

/** Months a business started now (after `delay` demolition months when converting) would earn before the game ends. */
function earningMonths(state: GameState, business: Business, delay: number, data: GameData): number {
  return data.game.months - (state.month + delay + business.buildMonths) + 1;
}

function owned(state: GameState, who: Owner, type: BusinessId): number {
  return state.town.blocks.filter((b) => b.owner === who && b.business?.type === type).length;
}

/** The tier's minBuildIncome while it applies (until minBuildIncomeUntil; 0 = always), else 0. */
function minBuildIncomeNow(state: GameState, p: RivalProfile): number {
  return p.minBuildIncome > 0 && (p.minBuildIncomeUntil === 0 || state.month <= p.minBuildIncomeUntil) ? p.minBuildIncome : 0;
}

/** Types it would start now, highest income first (rules 3–4 and the tier's build habits). */
export function businessChoices(state: GameState, who: Owner, p: RivalProfile, data: GameData, delay = 0): Business[] {
  const lowTrust = state.families[who].trust < p.skipGamblingBelowTrust;
  const m = state.month;
  const minIncome = minBuildIncomeNow(state, p);
  return [...data.businesses]
    .filter((b) => isUnlocked(b.id, m + delay, data))
    .filter((b) => !(lowTrust && b.id === 'gam'))
    .filter((b) => !(b.id === 'gam' && (owned(state, who, 'gam') >= p.maxDens || (p.densFrom > 0 && m < p.densFrom))))
    .filter((b) => !(b.id === 'ent' && owned(state, who, 'ent') >= p.maxVenues))
    .filter((b) => p.buildMinMonths <= 0 || earningMonths(state, b, delay, data) >= p.buildMinMonths)
    .filter((b) => b.incomePerMonth >= minIncome)
    .sort((a, b) => b.incomePerMonth - a.incomePerMonth);
}

// Rules 3–4: build the best affordable business on an owned empty space (bonus first, then unwatched).
// v16 placeAware: the best affordable (space × business) pair by block-based net (rivalPlacement.ts).
function tryBuild(state: GameState, who: Owner, p: RivalProfile, data: GameData): GameState | null {
  const spaces = state.town.blocks
    .filter((b) => b.owner === who && b.zone === 'LOT' && !b.business)
    .sort((a, b) => Number(b.bonus) - Number(a.bonus) || Number(a.watched) - Number(b.watched));
  if (spaces.length === 0) return null;
  if (p.placeAware) {
    const choices = businessChoices(state, who, { ...p, minBuildIncome: 0 }, data);
    const takesWeakerDeal = who === 'rival' && state.rivalTier === 1
      && (state.month + state.seed) % 4 === 0 && state.families[who].thisMonth.builtBlocks.length === 0;
    let best: { state: GameState; net: number } | undefined;
    for (const { block, business, net } of placements(state, spaces, choices, minBuildIncomeNow(state, p), data)) {
      if (best && net >= best.net) continue;
      const r = buildAction(state, who, block.id, business.id, data, { hireMissing: true });
      if (!r.ok || !keepsReserve(r.state, who, p, data)) continue;
      if (!takesWeakerDeal || best) return r.state;
      best = { state: r.state, net };
    }
    return best?.state ?? null;
  }
  for (const business of businessChoices(state, who, p, data)) {
    const r = buildAction(state, who, spaces[0].id, business.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

/**
 * Rule 5 order: empty spaces (bonus, normal, watched), then Shops, then Village ('all') or never ('emptyThenShops').
 * v15 shopsFrom: from that month, Shops come before every other block.
 */
export function buyOrder(block: Block, p: RivalProfile, month: number): number {
  if (p.shopsFrom > 0 && month >= p.shopsFrom && block.zone === 'SHO') return -1;
  if (block.zone === 'LOT') return block.bonus ? 0 : block.watched ? 2 : 1;
  if (block.zone === 'SHO') return 3;
  if (block.zone === 'R' && p.buyZones === 'all') return 4;
  return 9;
}

// Rule 5: buy the first affordable free block in that order, hiring its guards (at most buyPerMonth a month).
function tryBuy(state: GameState, who: Owner, p: RivalProfile, data: GameData): GameState | null {
  if (state.families[who].thisMonth.boughtBlocks.length >= p.buyPerMonth) return null;
  const candidates = state.town.blocks
    .filter((b) => b.owner === null && buyOrder(b, p, state.month) < 9)
    .sort((a, b) => buyOrder(a, p, state.month) - buyOrder(b, p, state.month));
  for (const block of candidates) {
    const r = buyBlockAction(state, who, block.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
  }
  return null;
}

// Its lowest-earning ready business (next-lowest if that one has no good upgrade) becomes the best
// affordable type that earns convertMinGain× as much and long enough.
function tryConvert(state: GameState, who: Owner, p: RivalProfile, data: GameData): GameState | null {
  if (!p.convert || !data.converting.allowed) return null;
  const income = (b: Block) => data.businesses.find((x) => x.id === b.business!.type)!.incomePerMonth;
  const ready = state.town.blocks
    .filter((b) => b.owner === who && isReady(b, state.month, data))
    .sort((a, b) => income(a) - income(b) || Number(b.bonus) - Number(a.bonus));
  for (const block of ready) {
    const delay = data.converting.demolishMonths;
    for (const target of businessChoices(state, who, p, data, delay)) {
      // v16 placeAware: compare block-based nets (grey bonus, ×1.3, salaries) instead of base incomes.
      const gains = p.placeAware
        ? placeNet(state, block, target.id, data) >= placeNet(state, block, block.business!.type, data) * p.convertMinGain
        : target.incomePerMonth >= income(block) * p.convertMinGain;
      if (!gains) continue;
      if (earningMonths(state, target, delay, data) < p.convertMinMonths) continue;
      const r = convertAction(state, who, block.id, target.id, data, { hireMissing: true });
      if (r.ok && keepsReserve(r.state, who, p, data)) return r.state;
    }
  }
  return null;
}

// Rules 6–7 (or a fixed level), High in the last month with endgameFees. Free (not an action).
function tryFees(state: GameState, who: Owner, p: RivalProfile, data: GameData): GameState | null {
  const f = state.families[who];
  let level = p.fees === 'rival' ? (f.trust >= p.feeHighAt ? 'H' : f.trust <= p.feeLowAt ? 'L' : null) : p.fees;
  if (p.endgameFees && state.month === data.game.months) level = 'H';
  if (!level || level === f.feeLevel) return null;
  const r = setFeeLevelAction(state, who, level, data);
  return r.ok ? r.state : null;
}

/** One step: the first rule that applies, from the top. null = nothing more to do this month. */
function nextStep(state: GameState, who: Owner, p: RivalProfile, data: GameData, actionsLeft: boolean) {
  const staffed = tryStaff(state, who, data);
  if (staffed) return { state: staffed, isAction: false };
  if (actionsLeft) {
    const bribed = tryBribe(state, who, p, data);
    if (bribed) return { state: bribed, isAction: true };
  }
  // Rule 2: below the reserve → do nothing else this month (save).
  if (state.families[who].cash < rivalReserve(state, who, p, data)) return null;
  if (actionsLeft) {
    const next =
      (p.buyFirst ? tryBuy(state, who, p, data) : null) ??
      tryBuild(state, who, p, data) ??
      (p.convertWhen === 'beforeBuy' ? tryConvert(state, who, p, data) : null) ??
      tryBuy(state, who, p, data) ??
      (p.convertWhen === 'afterBuy' ? tryConvert(state, who, p, data) : null);
    if (next) return { state: next, isAction: true };
  }
  const fees = tryFees(state, who, p, data);
  return fees ? { state: fees, isAction: false } : null;
}

/** One family plays its month by the rival rules, with its tier's habits (rival: state.rivalTier; else tier 1). */
export function ruleBasedTurn(state: GameState, who: Owner, data: GameData, tier?: number): GameState {
  if (state.over || state.families[who].lost) return state;
  const p = profileThisMonth(state, who, profileFor(state, who, data, tier), data);
  let s = state;
  // Stage 2 fights: guards back, staff ready businesses, then the fight step and war chest (GDD §10).
  const fights = data.fights.enabled;
  if (fights) {
    s = reguardAll(s, who, data);
    for (let staffed = tryStaff(s, who, data); staffed; staffed = tryStaff(s, who, data)) s = staffed;
    s = fightStepBefore(s, who, data, p.fight);
  }
  let actions = 0;
  // Safety net: every step staffs, buys, builds, converts, bribes or changes fees, so the loop ends well before this.
  for (let guard = 0; guard < 500; guard++) {
    const step = nextStep(s, who, p, data, actions < p.maxActions);
    if (!step) break;
    s = step.state;
    if (step.isAction) actions++;
  }
  return fights ? fightStepAfter(s, who, data, p.fight) : s;
}

export function rivalTurn(state: GameState, data: GameData): GameState {
  return ruleBasedTurn(state, 'rival', data);
}
