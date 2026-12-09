// Rival v2 (GDD v3.1 §10.1, docs/Rival_v2_spec.md): the habits a rule-based family plays by.
// Base profile = rival.rules + rival.v10 + fights.rival (today's rival). A tier = the base with that
// tier's rivalTiers.tiers[].eco / .fight keys replaced. Posture (behind / ahead by Net Worth, from
// month 4) replaces some keys for one month. v15: from fight.late.from, the late keys replace the same
// fight keys (after posture), and eco.shopsFrom puts Shops first in the buying order. Habits only: the rules are the same for both families.

import type { GameData, RivalFightSettings } from '../data';
import { netWorth } from './landValue';
import type { GameState } from './state';
import type { Owner } from './town';

/** fights.rival plus the rival v2 fight keys. Defaults = today's rival. */
export interface FightProfile extends RivalFightSettings {
  /** Most fighters in one attack (Infinity = no cap: tiers 1–2). */
  maxFighters: number;
  /** No attack before this month (0 = only fights.firstMonth). */
  attackFrom: number;
  /** No attack in a Slow month. */
  noSlow: boolean;
  /** War chest = ceil(chestRatio × your free count), capped by matchMax. */
  chestRatio: number;
  /** War chest at least this for 3 months after being attacked (0 = off). */
  chestAfterHit: number;
  /** v15: from month `from`, these keys replace the same fight keys (after posture). */
  late?: LateFight;
}

export interface LateFight {
  from: number;
  minChance?: number;
  minEdge?: number;
  maxSuspicion?: number;
  maxFighters?: number;
}

export type FeePolicy = 'rival' | 'L' | 'M' | 'H';

export interface PostureMod {
  [key: string]: unknown;
  fight?: Partial<FightProfile>;
}

export interface Posture {
  behindAt: number;
  aheadAt: number;
  behind?: PostureMod;
  ahead?: PostureMod;
}

export interface RivalProfile {
  bribeAt: number;
  reserveMode: 'months' | 'safe';
  reserveMonths: number;
  skipGamblingBelowTrust: number;
  fees: FeePolicy;
  feeHighAt: number;
  feeLowAt: number;
  /** High fees in the last month. */
  endgameFees: boolean;
  maxActions: number;
  buildPick: 'income';
  /** While month ≤ minBuildIncomeUntil (0 = always): only types with base income ≥ minBuildIncome (0 = off). */
  minBuildIncome: number;
  minBuildIncomeUntil: number;
  maxDens: number;
  maxVenues: number;
  /** No den before this month (0 = off). */
  densFrom: number;
  /** Don't start a business that would earn for fewer months than this. */
  buildMinMonths: number;
  buyZones: 'all' | 'emptyThenShops';
  buyPerMonth: number;
  buyFirst: boolean;
  /** v15: from this month, free Shops blocks come first in the buying order (0 = off). */
  shopsFrom: number;
  /** v16: build picks (space × business) by block-based net income; convert compares the same nets. */
  placeAware: boolean;
  convert: boolean;
  convertMinGain: number;
  convertMinMonths: number;
  convertWhen: 'beforeBuy' | 'afterBuy';
  /** Only with patience > 0 (none in v14): kept so the data loads. */
  patience: number;
  saveBlocksBuy: boolean;
  posture: Posture | null;
  fight: FightProfile;
}

function threshold(data: GameData, priority: number): number {
  const rule = data.rival.rules.find((r) => r.priority === priority);
  if (!rule || rule.threshold === null) throw new Error(`rival.rules: priority ${priority} needs a threshold`);
  return rule.threshold;
}

/** Today's rival (= tier 1). */
export function baseProfile(data: GameData): RivalProfile {
  const v10 = data.rival.v10;
  return {
    bribeAt: threshold(data, 1),
    reserveMode: 'months',
    reserveMonths: threshold(data, 2),
    skipGamblingBelowTrust: threshold(data, 4),
    fees: 'rival',
    feeHighAt: threshold(data, 6),
    feeLowAt: threshold(data, 7),
    endgameFees: false,
    maxActions: data.rival.maxActionsPerMonth,
    buildPick: 'income',
    minBuildIncome: 0,
    minBuildIncomeUntil: 0,
    maxDens: Infinity,
    maxVenues: Infinity,
    densFrom: 0,
    buildMinMonths: v10.minEarnMonthsToBuild,
    buyZones: 'all',
    buyPerMonth: Infinity,
    buyFirst: false,
    shopsFrom: 0,
    placeAware: false,
    convert: data.converting.allowed,
    convertMinGain: v10.convertMinIncomeGain,
    convertMinMonths: v10.convertMinEarnMonths,
    convertWhen: v10.convertWhen as RivalProfile['convertWhen'],
    patience: 0,
    saveBlocksBuy: false,
    posture: null,
    fight: { ...data.fights.rival, maxFighters: Infinity, attackFrom: 0, noSlow: false, chestRatio: 1, chestAfterHit: 0 },
  };
}

/** Tier N's habits: the base with that tier's eco / fight keys replaced. */
export function tierProfile(data: GameData, tier: number): RivalProfile {
  const base = baseProfile(data);
  const t = data.rivalTiers.tiers.find((x) => x.tier === tier);
  if (!t) throw new Error(`rivalTiers: there is no tier ${tier}`);
  const eco = t.eco as Partial<RivalProfile>;
  const fight = { ...base.fight, ...((t.fight ?? {}) as Partial<FightProfile>) };
  return { ...base, ...eco, maxActions: Math.min(base.maxActions, eco.maxActions ?? base.maxActions), posture: (eco.posture as Posture | undefined) ?? null, fight };
}

/** 'behind' / 'ahead' this month, or null (from month 4; Net Worth as shown on screen). */
export function postureOf(state: GameState, who: Owner, p: RivalProfile, data: GameData): 'behind' | 'ahead' | null {
  if (!p.posture || state.month < 4) return null;
  const opp: Owner = who === 'player' ? 'rival' : 'player';
  const mine = netWorth(state, who, data);
  const theirs = netWorth(state, opp, data);
  const gap = (mine - theirs) / Math.max(1, theirs);
  if (gap <= -p.posture.behindAt) return 'behind';
  if (gap >= p.posture.aheadAt) return 'ahead';
  return null;
}

/** From late.from: the late keys replace the same fight keys (`from` itself is not a fight key). */
function withLate(fight: FightProfile, month: number): FightProfile {
  if (!fight.late || month < fight.late.from) return fight;
  const { from: _from, ...keys } = fight.late;
  return { ...fight, ...keys };
}

/** The profile for this month. Order: tier keys → posture (behind / ahead) → late. */
export function profileThisMonth(state: GameState, who: Owner, p: RivalProfile, data: GameData): RivalProfile {
  const pos = postureOf(state, who, p, data);
  const mod = pos ? p.posture![pos] : undefined;
  if (!mod) return { ...p, fight: withLate(p.fight, state.month) };
  const { fight, ...eco } = mod;
  return { ...p, ...(eco as Partial<RivalProfile>), fight: withLate({ ...p.fight, ...(fight ?? {}) }, state.month) };
}

/** The family's tier for this game: the rival plays state.rivalTier; any other rule-based family tier 1. */
export function profileFor(state: GameState, who: Owner, data: GameData, tier?: number): RivalProfile {
  const p = tierProfile(data, tier ?? (who === 'rival' ? state.rivalTier : 1));
  // Old balance habits (reserve / bribe spread), if any.
  const h = state.habits[who];
  return h ? { ...p, reserveMonths: h.reserveMonths, bribeAt: h.bribeAt } : p;
}
