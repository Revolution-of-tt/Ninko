// v11 fights (Stage 2, Raid only) — SIMULATION COPY ONLY. Rules from
// Design/Ninkyo_Stage2_Rule_Decisions_2026-11-10.md (D1–D12). Everything is OFF unless the data
// has a `fights` section with enabled: true, so Stage 1 results are unchanged.
//
// Month flow: each family may order 1 secret fight during planning (fighters reserved, ¥ paid).
// At End month, after both families planned: fights resolve (first mover's first), then the
// normal month results (Suspicion, Trust, police raid…).

import type { GameData } from '../data';
import { dismissAction, recruitAction } from './actions';
import { businessData, isActiveTownBlock, isOpen } from './blockRules';
import { freeGangMembers } from './gangMembers';
import { monthIncome, trustMultiplier } from './income';
import { paydayDue, syncPayday } from './payday';
import { createRng } from './random';
import type { FamilyState, GameState } from './state';
import type { Block, Owner } from './town';
import { sharesSide } from './town';

// ------------------------------------------------------------------------------ rules (data)

export interface FightRules {
  enabled: boolean;
  home: number; // FightHome 1.35
  sharpness: number; // FightSharpness 2
  response: number; // FightResponse 0.75
  prepCost: number; // ¥ per fighter
  suspAtt: number;
  suspDef: number;
  trustAtt: number; // Trust lost by the attacker (positive number)
  winLossAtt: number; // attacker wins: share of fighters lost
  winLossDef: number; // attacker wins: share of defenders lost
  loseLossAtt: number;
  loseLossDef: number;
  closeMonths: number; // D4: closed for this many paydays
  firstMonth: number;
  /** D1: Village and Shops blocks can be raided. */
  townTargets: boolean;
  /** D1a: extra Trust lost when raiding a Village / Shops block. */
  villageRaidTrust: number;
  shopsRaidTrust: number;
  /** D6: extra Trust lost when a business/Shops target shares a side with any Village block. */
  nearVillageTrust: number;
  /** D5: 'payday' = this month's real line; 'normal' = Normal-demand amount. */
  stealMode: 'payday' | 'normal' | 'none';
  /** After a fight (won or lost), the attacker waits this many months before the next order (0 = off). */
  cooldownMonths: number;
  /** Attacker Suspicion grows by this much for each earlier fight it started (0 = flat). */
  suspAttStep: number;
  /** Attacker Trust cost grows by this much for each earlier fight it started (0 = flat). */
  trustAttStep: number;
  /** After being raided, the defender's blocks count home advantage × this for N months (1 = off). */
  alertHome: number;
  alertMonths: number;
  /** 'firstMover' (detail rule 2) or 'random' each month. */
  resolveOrder: 'firstMover' | 'random';
}

const OFF: FightRules = {
  enabled: false, home: 1.35, sharpness: 2, response: 0.75, prepCost: 200, suspAtt: 20, suspDef: 5, trustAtt: 4,
  winLossAtt: 0.2, winLossDef: 0.5, loseLossAtt: 0.5, loseLossDef: 0.2, closeMonths: 2, firstMonth: 3,
  townTargets: true, villageRaidTrust: 10, shopsRaidTrust: 0, nearVillageTrust: 2, stealMode: 'payday',
  cooldownMonths: 0, suspAttStep: 0, trustAttStep: 0, alertHome: 1, alertMonths: 0, resolveOrder: 'firstMover',
};

const cache = new WeakMap<object, FightRules>();
export function fightRules(data: GameData): FightRules {
  let r = cache.get(data);
  if (!r) {
    const d = data as unknown as Record<string, any>;
    const s2 = d.fights_stage2 ?? {};
    const fromStage2: Partial<FightRules> = {
      home: s2.FightHome, sharpness: s2.FightSharpness, response: s2.FightResponse, prepCost: s2.FightPrepCost,
      suspAtt: s2.FightHeatAtt, suspDef: s2.FightHeatDef, trustAtt: s2.FightTrustAtt,
      winLossAtt: s2.FightWinInjAtt, winLossDef: s2.FightWinInjDef, loseLossAtt: s2.FightLoseInjAtt, loseLossDef: s2.FightLoseInjDef,
      closeMonths: s2.RaidCloseMonths, firstMonth: s2.FightFirstMonth,
    };
    for (const k of Object.keys(fromStage2) as (keyof FightRules)[]) if (fromStage2[k] === undefined) delete fromStage2[k];
    r = { ...OFF, ...fromStage2, ...(d.fights ?? {}) } as FightRules;
    if (!d.fights) r.enabled = false;
    cache.set(data, r);
  }
  return r;
}

// ------------------------------------------------------------------------------ types

export interface FightOrder {
  attacker: Owner;
  targetId: string;
  fighters: number;
  /** ¥ paid at order time (refunded if the fight is cancelled, D12). */
  prepPaid: number;
  month: number;
  /** v15: false = close only (no takeover even if the rule allows it). */
  takeover?: boolean;
}

export interface FightRecord {
  month: number;
  attacker: Owner;
  defender: Owner;
  targetId: string;
  /** 'R' | 'SHO' | a business id */
  target: string;
  cancelled: boolean;
  fighters: number;
  defense: number;
  chance: number;
  won: boolean;
  stolen: number;
  /** Rough gap swing: stolen + closed months of the target's line. */
  swing: number;
  lostAtt: number;
  lostDef: number;
  lostDefStaff: number;
  trustCost: number;
  nearVillage: boolean;
  /** v15: the attacker took the business. */
  takeover?: boolean;
  takenType?: string;
}

const other = (o: Owner): Owner => (o === 'player' ? 'rival' : 'player');

function setFamily(s: GameState, who: Owner, f: FamilyState): GameState {
  return { ...s, families: { ...s.families, [who]: f } };
}

export function freeOf(s: GameState, who: Owner, data: GameData): number {
  return freeGangMembers(s.town, who, s.families[who].gangMembers, data);
}

// ------------------------------------------------------------------------------ v15 Step 5: hidden free gang members
// Data switch `hiddenFree` (off by default): each family sees the other's free gang members only as a range.
//   { width: W }        fixed width: lo = t - u, hi = lo + W, u uniform 0..W (whole men), redrawn each month
//   { pct: P, min: M }  proportional: about ±P of the true count, at least M wide
// Bots read the range by FightProfile.read: 'lo' (bold) | 'mid' (default) | 'hi' (careful).
// The fight itself always uses the real Defense.
export interface HiddenFree { width?: number; pct?: number; min?: number; }
export function hiddenFreeRule(data: GameData): HiddenFree | null {
  const h = (data as unknown as { hiddenFree?: HiddenFree }).hiddenFree;
  return h && (h.width || h.pct) ? h : null;
}
function hash01(...xs: number[]): number {
  let h = 2166136261 >>> 0;
  for (const x of xs) { h ^= (x | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** The range `observer` sees for the other family's free gang members this month. */
export function freeRange(s: GameState, observer: Owner, data: GameData): { lo: number; hi: number; real: number } {
  const t = Math.max(0, freeOf(s, other(observer), data));
  const h = hiddenFreeRule(data);
  if (!h) return { lo: t, hi: t, real: t };
  const u = hash01(s.seed, s.month, observer === 'player' ? 1 : 2);
  if (h.width) {
    const off = Math.floor(u * (h.width + 1)); // 0..W
    let lo = t - off, hi = lo + h.width;
    if (lo < 0) { hi -= lo; lo = 0; }
    return { lo, hi, real: t };
  }
  const w = Math.max(h.min ?? 2, Math.round(2 * h.pct! * t));
  const off = Math.floor(u * (w + 1));
  let lo = t - off, hi = lo + w;
  if (lo < 0) { hi -= lo; lo = 0; }
  return { lo, hi, real: t };
}
// ------------------------------------------------------------------------------ v15 Step 5: Takeover
// Data switch `takeover` (off by default): a won attack on an open BUSINESS hands the block + business to the attacker
// (Village/Shops keep the closure rule). Brakes (each optional):
//   fee: share of the old build cost the attacker pays (b) · downgrade: the business drops one level (c)
//   minChance: only if the fight's win chance was at least this, else a normal closure (d) · from: first month (d)
//   trust: extra Trust the attacker loses (e) · closeMonths: paydays the taken business stays shut (0 = opens next month)
// Staff (a): the attacker's surviving free men staff it at once if it has enough, else it waits "Ready · needs N".
export interface TakeoverRule { fee?: number; downgrade?: boolean; minChance?: number; from?: number; trust?: number; closeMonths?: number; minType?: string; maxType?: string;
  /** 'defender': the fee is paid to the defender (a forced sale at that price); default: to nobody. */ feeTo?: 'defender'; }
export function takeoverRule(data: GameData): TakeoverRule | null {
  const t = (data as unknown as { takeover?: (TakeoverRule & { fromMonth?: number }) | false }).takeover;
  if (!t) return null;
  return t.fromMonth !== undefined && t.from === undefined ? { ...t, from: t.fromMonth } : t; // v17 export spells it fromMonth
}
const LADDER = ['stall', 'rest', 'bar', 'ent', 'gam'];
export function takenType(type: string, data: GameData): string {
  const t = takeoverRule(data);
  if (!t?.downgrade) return type;
  const i = LADDER.indexOf(type);
  return i > 0 ? LADDER[i - 1] : type;
}
/** Would a fight on this block at this win chance be a takeover (cash aside)? */
export function takeoverApplies(s: GameState, block: Block, chance: number, data: GameData): boolean {
  const t = takeoverRule(data);
  if (!t || !block.business) return false;
  if (t.from && s.month < t.from) return false;
  if (t.minChance && chance + 1e-9 < t.minChance) return false;
  if (t.minType && LADDER.indexOf(block.business.type) < LADDER.indexOf(t.minType)) return false;
  if (t.maxType && LADDER.indexOf(block.business.type) > LADDER.indexOf(t.maxType)) return false;
  return true;
}
const bizOf = (type: string, data: GameData) => data.businesses.find((b) => b.id === type)!;

/** What a bot believes the other family's free count is. */
export function seenFree(s: GameState, observer: Owner, data: GameData, read: 'lo' | 'mid' | 'hi' = 'mid'): number {
  const r = freeRange(s, observer, data);
  if (!hiddenFreeRule(data)) return r.real;
  return read === 'lo' ? r.lo : read === 'hi' ? r.hi : (r.lo + r.hi) / 2;
}

// ------------------------------------------------------------------------------ targets & odds

/** D1: an open business, or a guarded open Village/Shops block (if allowed). */
export function isValidTarget(block: Block | undefined, defender: Owner, month: number, data: GameData): boolean {
  if (!block || block.owner !== defender) return false;
  if (block.business) return isOpen(block, month, data);
  if (block.zone === 'R' || block.zone === 'SHO') return fightRules(data).townTargets && isActiveTownBlock(block, month);
  return false;
}

/** Guards/staff on the target block. */
export function blockGuards(block: Block, data: GameData): number {
  if (block.business) return businessData(block, data)!.gangMembers;
  return data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
}

/** D2: staff + 0.75 × defender's free gang members. */
export function defenseOf(s: GameState, block: Block, data: GameData): number {
  const def = block.owner!;
  return blockGuards(block, data) + fightRules(data).response * Math.max(0, freeOf(s, def, data));
}

export function winChance(attackers: number, defense: number, data: GameData, home = fightRules(data).home): number {
  const r = fightRules(data);
  if (attackers <= 0) return 0;
  const a = attackers ** r.sharpness;
  return a / (a + (home * defense) ** r.sharpness);
}

/** Fewest attackers for at least `chance`. */
export function attackersFor(chance: number, defense: number, data: GameData, home = fightRules(data).home): number {
  const r = fightRules(data);
  return Math.max(1, Math.ceil(home * defense * (chance / (1 - chance)) ** (1 / r.sharpness) - 1e-9));
}

/** Home advantage against a family (alert after being raided). */
export function homeAgainst(s: GameState, defender: Owner, data: GameData): number {
  const r = fightRules(data);
  if (r.alertMonths <= 0 || r.alertHome === 1) return r.home;
  const hit = (s.fightLog ?? []).some((f) => !f.cancelled && f.defender === defender && s.month - f.month <= r.alertMonths && s.month > f.month);
  return hit ? r.home * r.alertHome : r.home;
}

/** Earlier fights this family started (not cancelled). */
export function fightsStarted(s: GameState, who: Owner): number {
  return (s.fightLog ?? []).filter((f) => !f.cancelled && f.attacker === who).length;
}

/** Cooldown: months until this family may order again (0 = can order). */
export function cooldownLeft(s: GameState, who: Owner, data: GameData): number {
  const r = fightRules(data);
  if (r.cooldownMonths <= 0) return 0;
  const last = (s.fightLog ?? []).filter((f) => !f.cancelled && f.attacker === who).map((f) => f.month);
  if (!last.length) return 0;
  return Math.max(0, Math.max(...last) + r.cooldownMonths + 1 - s.month);
}

const nearVillage = (s: GameState, block: Block) => s.town.blocks.some((b) => b.zone === 'R' && sharesSide(b, block));

/** Extra Trust the attacker loses on top of trustAtt (D1a, D6). */
export function extraTrust(s: GameState, block: Block, data: GameData): number {
  const r = fightRules(data);
  if (block.zone === 'R') return r.villageRaidTrust;
  const shops = block.zone === 'SHO' ? r.shopsRaidTrust : 0;
  return shops + (nearVillage(s, block) ? r.nearVillageTrust : 0);
}

/** D5: the target's line from this month's payday (after the Trust effect). */
export function targetLine(s: GameState, block: Block, data: GameData, mode = fightRules(data).stealMode): number {
  if (mode === 'none') return 0;
  const def = block.owner!;
  const inc = monthIncome(s, def, data);
  if (block.business) {
    const line = inc.businesses.find((b) => b.blockId === block.id);
    if (!line) return 0;
    return (mode === 'normal' ? line.amount / line.demandMultiplier : line.amount) * inc.trustMultiplier;
  }
  if (block.zone === 'R') return (inc.villageBlocks ? inc.fees / inc.villageBlocks : 0) * inc.trustMultiplier;
  if (block.zone === 'SHO') return inc.rentPerShop * inc.trustMultiplier;
  return 0;
}

/** Shops closure also switches off +5% on the defender's businesses (rough monthly amount). */
function shopsEffectLine(s: GameState, block: Block, data: GameData): number {
  if (block.zone !== 'SHO') return 0;
  const d = data as unknown as Record<string, any>;
  const bonus = d.blockEffects?.shopsBusinessIncomeBonusPerBlock ?? 0;
  const inc = monthIncome(s, block.owner!, data);
  const shopsActive = inc.shopBlocks;
  const biz = inc.businesses.reduce((a, b) => a + b.amount, 0) / (1 + shopsActive * bonus);
  return biz * bonus * inc.trustMultiplier;
}

/** Rough gap swing of a won raid (for bots and the report): stolen + closed months. */
export function swingOf(s: GameState, block: Block, data: GameData): number {
  const r = fightRules(data);
  const left = data.game.months - s.month; // paydays left after this month
  const closed = Math.min(r.closeMonths, left);
  const normalLine = targetLine(s, block, data, 'normal') || targetLine(s, block, data, 'payday');
  return targetLine(s, block, data) + closed * (normalLine + shopsEffectLine(s, block, data));
}

/** Rough gap swing of a won TAKEOVER: loot + the defender loses the business, the attacker gains the (maybe smaller) one. */
export function swingTakeover(s: GameState, block: Block, data: GameData): number {
  const t = takeoverRule(data)!;
  const left = data.game.months - s.month;
  const share = data.land.businessValueShareOfBuildCost;
  const old = bizOf(block.business!.type, data), nu = bizOf(takenType(block.business!.type, data), data);
  const normalLine = targetLine(s, block, data, 'normal') || targetLine(s, block, data, 'payday');
  const newLine = normalLine * (nu.incomePerMonth / old.incomePerMonth);
  const open = Math.max(0, left - (t.closeMonths ?? 0));
  const salary = data.gangMembers.salaryPerMonth;
  return targetLine(s, block, data) + share * (old.buildCost + nu.buildCost) - (t.feeTo === 'defender' ? 2 : 1) * (t.fee ?? 0) * old.buildCost
    + left * normalLine + open * newLine - left * nu.gangMembers * salary + (block.bookValue ?? 0) * 2;
}

// ------------------------------------------------------------------------------ ordering

export type OrderResult = { ok: true; state: GameState } | { ok: false; error: string };

/** Order a secret fight (planning). Hires the missing fighters if asked. Pays ¥ per fighter now. */
export function orderFight(s0: GameState, who: Owner, targetId: string, fighters: number, data: GameData, hireMissing = false, takeover = true): OrderResult {
  const r = fightRules(data);
  if (!r.enabled) return { ok: false, error: 'Fights are off' };
  if (s0.over) return { ok: false, error: 'Game over' };
  if (s0.month < r.firstMonth) return { ok: false, error: `No fights before month ${r.firstMonth}` };
  if (s0.fightOrders?.[who]) return { ok: false, error: 'Already ordered a fight this month' };
  if (cooldownLeft(s0, who, data) > 0) return { ok: false, error: 'Your men need time to recover' };
  if (!Number.isInteger(fighters) || fighters < 1) return { ok: false, error: 'At least 1 fighter' };
  const block = s0.town.blocks.find((b) => b.id === targetId);
  if (!isValidTarget(block, other(who), s0.month, data)) return { ok: false, error: 'Not a valid target' };
  let s = s0;
  const reserved = s.families[who].thisMonth.fightReserved ?? 0;
  const free = freeOf(s, who, data) - reserved;
  const short = fighters - Math.max(0, free);
  if (short > 0) {
    if (!hireMissing) return { ok: false, error: 'Not enough free gang members' };
    const h = recruitAction(s, who, short, data);
    if (!h.ok) return h;
    s = h.state;
  }
  const prep = fighters * r.prepCost;
  const f = s.families[who];
  if (f.cash + 1e-6 < prep) return { ok: false, error: 'Not enough cash' };
  s = setFamily(s, who, {
    ...f,
    cash: f.cash - prep,
    thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent + prep, fightReserved: reserved + fighters },
  });
  const order: FightOrder = { attacker: who, targetId, fighters, prepPaid: prep, month: s.month, takeover };
  return { ok: true, state: { ...s, fightOrders: { ...(s.fightOrders ?? {}), [who]: order } } };
}

// ------------------------------------------------------------------------------ resolving

const roundHalfUp = (x: number) => Math.floor(x + 0.5 + 1e-9);

function resolveOne(s0: GameState, order: FightOrder, data: GameData): GameState {
  const r = fightRules(data);
  const att = order.attacker;
  const def = other(att);
  let s = s0;
  const block = s.town.blocks.find((b) => b.id === order.targetId);
  const base: FightRecord = {
    month: s.month, attacker: att, defender: def, targetId: order.targetId,
    target: block?.business?.type ?? block?.zone ?? '?', cancelled: true, fighters: 0, defense: 0, chance: 0,
    won: false, stolen: 0, swing: 0, lostAtt: 0, lostDef: 0, lostDefStaff: 0, trustCost: 0, nearVillage: false,
  };
  const fighters = Math.min(order.fighters, Math.max(0, freeOf(s, att, data)));
  // D12: target no longer valid (or no fighters left) → cancelled, no cost.
  if (!isValidTarget(block, def, s.month, data) || fighters < 1) {
    const f = s.families[att];
    s = setFamily(s, att, { ...f, cash: f.cash + order.prepPaid, thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent - order.prepPaid } });
    return { ...s, fightLog: [...(s.fightLog ?? []), base] };
  }
  const target = block!;
  const guards = blockGuards(target, data);
  const defFree = Math.max(0, freeOf(s, def, data));
  const defense = guards + r.response * defFree;
  const chance = winChance(fighters, defense, data, homeAgainst(s, def, data));
  const rng = createRng(s.rngState);
  const won = rng.next() < chance;
  s = { ...s, rngState: rng.getState() };

  const stolen = won ? targetLine(s, target, data) : 0;
  const swing = won ? swingOf(s, target, data) : 0;
  const lostAtt = roundHalfUp((won ? r.winLossAtt : r.loseLossAtt) * fighters);
  const lostDef = Math.min(guards + defFree, roundHalfUp((won ? r.winLossDef : r.loseLossDef) * (guards + defFree)));
  const lostDefFree = Math.min(lostDef, defFree);
  const lostDefStaff = lostDef - lostDefFree; // D3a: free first, then the target's staff/guards
  const trustCost = r.trustAtt + r.trustAttStep * fightsStarted(s, att) + extraTrust(s, target, data);
  const salary = data.gangMembers.salaryPerMonth;

  // Town changes: closure (D4) and lost staff (D3a).
  const month = s.month;
  const town = {
    ...s.town,
    blocks: s.town.blocks.map((b) => {
      if (b.id !== target.id) return b;
      let nb: Block = { ...b };
      if (lostDefStaff > 0) {
        if (nb.business) nb.business = { ...nb.business, staffed: false };
        else nb.unguarded = true;
      }
      if (won) {
        if (nb.business) nb.business = { ...nb.business, closedFrom: month + 1, closedUntil: month + 1 + r.closeMonths };
        else nb = { ...nb, closedFrom: month + 1, closedUntil: month + 1 + r.closeMonths };
      }
      return nb;
    }),
  };
  const before = s;
  s = { ...s, town };

  // Attacker: fighters lost, Suspicion, Trust, stolen income. Lost members' salary for this month stays paid
  // (resolveMonth would refund it, so take it back here).
  const fa = s.families[att];
  const attDueBefore = paydayDue(before, att, data).income;
  s = setFamily(s, att, {
    ...fa,
    gangMembers: fa.gangMembers - lostAtt,
    cash: fa.cash + stolen - lostAtt * salary,
    suspicion: fa.suspicion + r.suspAtt + r.suspAttStep * fightsStarted(before, att),
    thisMonth: { ...fa.thisMonth, trustOnBuild: fa.thisMonth.trustOnBuild - trustCost, fightReserved: 0 },
  });
  // v14 sim fix (switch `simFixAttackerIncome`, off by default): like the game, this month's payday isn't cut by the
  // attack's Suspicion (the game adds it at month end), so income already paid is kept.
  if ((data as unknown as { simFixAttackerIncome?: boolean }).simFixAttackerIncome) {
    const attDueAfter = paydayDue(s, att, data).income;
    if (attDueBefore > attDueAfter) { const f2 = s.families[att]; s = setFamily(s, att, { ...f2, thisMonth: { ...f2.thisMonth, keptIncome: f2.thisMonth.keptIncome + (attDueBefore - attDueAfter) } }); }
  }
  // Defender: members lost, Suspicion; income already paid this month is kept.
  const fd = s.families[def];
  const dueBefore = paydayDue(before, def, data).income;
  s = setFamily(s, def, { ...fd, gangMembers: fd.gangMembers - lostDef, cash: fd.cash - lostDef * salary, suspicion: fd.suspicion + r.suspDef });
  const dueAfter = paydayDue(s, def, data).income;
  if (dueBefore > dueAfter) {
    const f2 = s.families[def];
    s = setFamily(s, def, { ...f2, thisMonth: { ...f2.thisMonth, keptIncome: f2.thisMonth.keptIncome + (dueBefore - dueAfter) } });
  }
  // v15 Takeover: hand the business block to the attacker (instead of the 2-payday closure).
  let took = false; let tType: string | undefined;
  {
    const t = takeoverRule(data);
    const fee = t && target.business ? (t.fee ?? 0) * bizOf(target.business.type, data).buildCost : 0;
    if (won && t && order.takeover !== false && takeoverApplies(before, target, chance, data) && s.families[att].cash + 1e-6 >= fee) {
      took = true;
      const oldType = target.business!.type; tType = takenType(oldType, data);
      const share = data.land.businessValueShareOfBuildCost;
      const book = target.bookValue ?? 0;
      const sameMonth = target.boughtMonth === s.month;
      const cm = t.closeMonths ?? 0;
      const tb = s.town.blocks.find((b) => b.id === target.id)!;
      const nb: Block = { ...tb, owner: att, business: { ...tb.business!, type: tType as any, staffed: true, closedFrom: s.month, closedUntil: s.month + 1 + cm } };
      let town2 = { ...s.town, blocks: s.town.blocks.map((b) => (b.id === target.id ? nb : b)) };
      let s2: GameState = { ...s, town: town2 };
      if (freeOf(s2, att, data) < 0) {
        town2 = { ...town2, blocks: town2.blocks.map((b) => (b.id === target.id ? { ...nb, business: { ...nb.business!, staffed: false } } : b)) };
        s2 = { ...s2, town: town2 };
      }
      const fa2 = s2.families[att], fd2 = s2.families[def];
      s2 = setFamily(s2, att, { ...fa2, cash: fa2.cash - fee, landValue: fa2.landValue + book,
        businessValue: fa2.businessValue + bizOf(tType, data).buildCost * share,
        thisMonth: { ...fa2.thisMonth, trustOnBuild: fa2.thisMonth.trustOnBuild - (t.trust ?? 0), spent: fa2.thisMonth.spent + fee } });
      s2 = setFamily(s2, def, { ...fd2, cash: fd2.cash + (t.feeTo === 'defender' ? fee : 0),
        landValue: sameMonth ? fd2.landValue : fd2.landValue - book,
        businessValue: fd2.businessValue - bizOf(oldType, data).buildCost * share,
        thisMonth: sameMonth ? { ...fd2.thisMonth, landBought: fd2.thisMonth.landBought - book } : fd2.thisMonth });
      if (sameMonth) { const fa3 = s2.families[att]; s2 = setFamily(s2, att, { ...fa3, thisMonth: { ...fa3.thisMonth, landBought: fa3.thisMonth.landBought + book } }); s2 = setFamily(s2, att, { ...s2.families[att], landValue: s2.families[att].landValue - book }); }
      // Defender keeps this month's income already paid for it.
      const due2 = paydayDue(s2, def, data).income; const dueNow = paydayDue(s, def, data).income;
      if (dueNow > due2) { const f3 = s2.families[def]; s2 = setFamily(s2, def, { ...f3, thisMonth: { ...f3.thisMonth, keptIncome: f3.thisMonth.keptIncome + (dueNow - due2) } }); }
      s = s2;
    }
  }
  const rec: FightRecord = {
    ...base, cancelled: false, fighters, defense, chance, won, stolen, swing, lostAtt, lostDef, lostDefStaff, trustCost: trustCost + (took ? (takeoverRule(data)?.trust ?? 0) : 0),
    nearVillage: target.zone !== 'R' && nearVillage(s, target), takeover: took, takenType: tType,
  };
  return { ...s, fightLog: [...(s.fightLog ?? []), rec] };
}

/** Street Life: resolve this month's fights, first mover's first (detail rule 2). */
export function resolveFights(state: GameState, data: GameData): GameState {
  if (!fightRules(data).enabled) return state;
  let s = state;
  let firstUp = s.firstMover;
  if (fightRules(data).resolveOrder === 'random' && s.fightOrders?.player && s.fightOrders?.rival) {
    const rng = createRng(s.rngState);
    if (rng.next() < 0.5) firstUp = other(firstUp);
    s = { ...s, rngState: rng.getState() };
  }
  const order: Owner[] = [firstUp, other(firstUp)];
  for (const who of order) {
    const o = s.fightOrders?.[who];
    if (o) s = resolveOne(s, o, data);
  }
  for (const who of order) {
    const f = s.families[who];
    if (f.thisMonth.fightReserved) s = setFamily(s, who, { ...f, thisMonth: { ...f.thisMonth, fightReserved: 0 } });
  }
  return { ...s, fightOrders: {} };
}

/** After the month results: remember each family's free gang members (rival rule D8). */
export function recordFreeHistory(state: GameState, data: GameData): GameState {
  if (!fightRules(data).enabled) return state;
  const h = state.freeHistory ?? { player: [], rival: [] };
  return {
    ...state,
    freeHistory: { player: [...h.player, hiddenFreeRule(data) ? seenFree(state, 'rival', data) : freeOf(state, 'player', data)], rival: [...h.rival, hiddenFreeRule(data) ? seenFree(state, 'player', data) : freeOf(state, 'rival', data)] },
  };
}

// ------------------------------------------------------------------------------ fight bots

export interface FightProfile {
  /**
   * peaceful: never fights, no war chest · guarded: keeps `keepFree`, never attacks ·
   * raider: attacks whenever worth it · adaptive: attacks when the other family is weak (≤ weakAt free)
   * or hit it last month, otherwise matches its free members · rival: rival rules 1–3 (D8).
   */
  style: 'peaceful' | 'guarded' | 'raider' | 'adaptive' | 'rival';
  keepFree: number;
  matchMax: number;
  /** D8: match the other family's lowest free count over the last 2 months (else: current). */
  matchLowest2: boolean;
  dismissAbove: boolean;
  minChance: number;
  strikeBackChance: number;
  weakAt: number;
  townTargets: boolean;
  trustFloor: number;
  maxSuspicion: number;
  /** Reserve (months of salaries) the fight spending must keep. */
  reserveMonths: number;
  /** Attack only if expected gap gain ≥ this × cost. */
  minEdge: number;
  maxFighters: number;
  /** Only raid targets whose gap swing is at least this (¥). */
  minSwing: number;
  /** Rival: war chest never below this from the first fight month. */
  baseChest: number;
  /** v13 sims: no attacks before this month. */
  attackFrom?: number;
  /** v13 sims: never attack in a Slow month (loot = this month's takings). */
  noSlow?: boolean;
  /** v13 sims: last month: dismiss every free gang member not fighting. */
  endgameDismiss?: boolean;
  /** v13 rival v2: war chest = this × the other family's free count (default 1), still capped by matchMax. */
  chestRatio?: number;
  /** v13 rival v2: war chest at least this for 3 months after being attacked. */
  chestAfterHit?: number;
  /** v14 sims (Tata bot): keepFree (and baseChest) only from this month; before it at most 1. */
  keepFreeFrom?: number;
  /** v14 sims (rival fix): from month `from`, these keys replace the profile's (a late-game push). */
  /** v15 Step 5: how a bot reads the other family's hidden free range ('mid' default). */
  read?: 'lo' | 'mid' | 'hi';
  /** v15: how it reads the range for the "you look weak" test only (default = read). */
  readWeak?: 'lo' | 'mid' | 'hi';
  /** v15: this bot never takes over (orders close-only attacks). */
  noTakeover?: boolean;
  late?: { from: number } & Partial<Pick<FightProfile, 'minChance' | 'minEdge' | 'maxSuspicion' | 'weakAt' | 'maxFighters' | 'trustFloor' | 'noSlow'>>;
}

export const FIGHT_PEACEFUL: FightProfile = {
  style: 'peaceful', keepFree: 0, matchMax: 0, matchLowest2: false, dismissAbove: false, minChance: 0.6, strikeBackChance: 0.5,
  weakAt: 1, townTargets: false, trustFloor: 40, maxSuspicion: 70, reserveMonths: 2, minEdge: 1, maxFighters: 12,
  minSwing: 0, baseChest: 0,
};

export const FIGHT_RIVAL: FightProfile = { ...FIGHT_PEACEFUL, style: 'rival', matchMax: 5, matchLowest2: true, dismissAbove: true };

export function rivalFightProfile(data: GameData): FightProfile {
  const d = data as unknown as Record<string, any>;
  return { ...FIGHT_RIVAL, ...(d.fights?.rival ?? {}) };
}

const recentFree = (s: GameState, who: Owner, months: number): number[] => (s.freeHistory?.[who] ?? []).slice(-months);

function attackedLastMonth(s: GameState, who: Owner): boolean {
  return (s.fightLog ?? []).some((f) => f.month === s.month - 1 && f.defender === who && !f.cancelled);
}

/** War chest target: how many free gang members to keep this month. */
function warChest(s: GameState, who: Owner, p: FightProfile, data: GameData): number {
  const opp = other(who);
  if (s.month < fightRules(data).firstMonth) return 0;
  if (p.keepFreeFrom && s.month < p.keepFreeFrom) p = { ...p, keepFree: Math.min(p.keepFree, 1), baseChest: Math.min(p.baseChest, 1) };
  switch (p.style) {
    case 'peaceful': return 0;
    case 'guarded': return p.keepFree;
    case 'raider': return p.keepFree;
    case 'adaptive':
    case 'rival': {
      const seen = p.matchLowest2 ? recentFree(s, opp, 2) : [Math.max(0, seenFree(s, who, data, p.read))];
      const base = seen.length ? Math.min(...seen) : 0;
      const hitLately = p.chestAfterHit && (s.fightLog ?? []).some((f) => !f.cancelled && f.defender === who && s.month - f.month <= 3);
      return Math.max(p.keepFree, p.baseChest, hitLately ? p.chestAfterHit! : 0, Math.min(p.matchMax, Math.ceil((p.chestRatio ?? 1) * Math.max(0, base))));
    }
  }
}

interface Plan { targetId: string; fighters: number; hires: number; edge: number; }

function bestRaid(s: GameState, who: Owner, p: FightProfile, minChance: number, data: GameData): Plan | null {
  const r = fightRules(data);
  const f = s.families[who];
  if (f.suspicion + r.suspAttStep * fightsStarted(s, who) > p.maxSuspicion) return null;
  const opp = other(who);
  const myFree = Math.max(0, freeOf(s, who, data) - (f.thisMonth.fightReserved ?? 0));
  const salary = data.gangMembers.salaryPerMonth;
  const left = data.game.months - s.month;
  const myIncome = monthIncome(s, who, data);
  // Value of 1 Trust point: 0.4% of income per month for the months left (Trust effect ±20% over 50 points).
  const trustValue = (data.trust.incomeEffectAtExtremes / (data.trust.max / 2)) * myIncome.subtotal * left;
  let best: Plan | null = null;
  for (const b of s.town.blocks) {
    if (!isValidTarget(b, opp, s.month, data)) continue;
    if (!b.business && !p.townTargets) continue;
    const tc = r.trustAtt + r.trustAttStep * fightsStarted(s, who) + extraTrust(s, b, data);
    if (f.trust - tc < p.trustFloor) continue;
    const D = blockGuards(b, data) + r.response * Math.max(0, seenFree(s, who, data, p.read));
    const swing = swingOf(s, b, data);
    if (swing < p.minSwing) continue;
    const home = homeAgainst(s, opp, data);
    const aMin = attackersFor(minChance, D, data, home);
    for (let A = aMin; A <= Math.min(p.maxFighters, aMin + 3); A++) {
      const hires = Math.max(0, A - myFree);
      const pw = winChance(A, D, data, home);
      const expLost = pw * r.winLossAtt * A + (1 - pw) * r.loseLossAtt * A;
      // Money cost: prep + recruit cost of new hires + replacing expected losses + Trust.
      const cost = A * r.prepCost + (r.suspAttStep * fightsStarted(s, who) + r.suspAtt) * 0 + hires * data.gangMembers.recruitCost + expLost * data.gangMembers.recruitCost + tc * trustValue;
      const tkFee = takeoverRule(data) && b.business ? (takeoverRule(data)!.fee ?? 0) * bizOf(b.business.type, data).buildCost : 0;
      const tkOk = !p.noTakeover && takeoverApplies(s, b, pw, data) && f.cash - A * r.prepCost - hires * (data.gangMembers.recruitCost + salary) >= tkFee;
      const gain = pw * (tkOk ? swingTakeover(s, b, data) : swing);
      const edge = gain - p.minEdge * cost;
      // Cash: prep + hires (recruit + first salary) must keep the reserve.
      const cashNeed = A * r.prepCost + hires * (data.gangMembers.recruitCost + salary);
      const reserveAfter = p.reserveMonths * (f.gangMembers + hires) * salary;
      if (f.cash - cashNeed < reserveAfter) continue;
      if (edge > 0 && (!best || edge > best.edge)) best = { targetId: b.id, fighters: A, hires, edge };
    }
  }
  return best;
}

/** Fight step before the economy turn: maybe order a raid, then reserve/hire the war chest. */
export function fightTurnBefore(s0: GameState, who: Owner, p: FightProfile, data: GameData): GameState {
  const r = fightRules(data);
  if (!r.enabled || s0.over || s0.families[who].lost || p.style === 'peaceful') return s0;
  let s = s0;
  const opp = other(who);
  if (p.late && s.month >= p.late.from) p = { ...p, ...p.late };
  if (s.month >= Math.max(r.firstMonth, p.attackFrom ?? 0) && !(p.noSlow && s.demand === 'slow') && !s.fightOrders?.[who] && cooldownLeft(s, who, data) === 0) {
    const hit = attackedLastMonth(s, who);
    const oppFree = Math.max(0, seenFree(s, who, data, p.readWeak ?? p.read));
    let minChance: number | null = null;
    if (p.style === 'raider') minChance = p.minChance;
    if (p.style === 'adaptive' || p.style === 'rival') {
      if (hit) minChance = p.strikeBackChance;
      else if (oppFree <= p.weakAt) minChance = p.minChance;
    }
    if (minChance !== null) {
      const plan = bestRaid(s, who, p, minChance, data);
      if (plan) {
        const o = orderFight(s, who, plan.targetId, plan.fighters, data, true, !p.noTakeover);
        if (o.ok) s = o.state;
      }
    }
  }
  // War chest: keep `target` free gang members (hire up to it, keeping the reserve).
  const target = warChest(s, who, p, data);
  const f = s.families[who];
  const reserved = f.thisMonth.fightReserved ?? 0;
  const free = Math.max(0, freeOf(s, who, data));
  const want = Math.max(target, reserved);
  let need = want - free;
  const salary = data.gangMembers.salaryPerMonth;
  while (need > 0) {
    const cost = need * (data.gangMembers.recruitCost + salary);
    const reserveAfter = p.reserveMonths * (f.gangMembers + need) * salary;
    if (f.cash - cost >= reserveAfter) break;
    need--;
  }
  if (need > 0) {
    const h = recruitAction(s, who, need, data);
    if (h.ok) s = h.state;
  }
  const keep = Math.min(Math.max(0, freeOf(s, who, data)), want);
  const f2 = s.families[who];
  return setFamily(s, who, { ...f2, thisMonth: { ...f2.thisMonth, fightReserved: keep } });
}

/** Fight step after the economy turn: dismiss free gang members above the war chest (D8). */
export function fightTurnAfter(s0: GameState, who: Owner, p: FightProfile, data: GameData): GameState {
  const r = fightRules(data);
  const last = !!p.endgameDismiss && s0.month === data.game.months;
  if (!r.enabled || s0.over || s0.families[who].lost || !(p.dismissAbove || last)) return s0;
  const target = Math.max(last ? 0 : warChest(s0, who, p, data), s0.fightOrders?.[who]?.fighters ?? 0);
  const extra = freeOf(s0, who, data) - target;
  if (extra <= 0) return s0;
  const d = dismissAction(s0, who, extra, data);
  return d.ok ? d.state : s0;
}

// ------------------------------------------------------------------------------ re-guarding (D3a)

/** Bots: put guards back on Village/Shops blocks that lost one (hiring if needed). */
export function reguardAll(s0: GameState, who: Owner, data: GameData): GameState {
  let s = s0;
  for (const b of s.town.blocks) {
    if (b.owner !== who || !b.unguarded) continue;
    const tried = { ...s, town: { ...s.town, blocks: s.town.blocks.map((x) => (x.id === b.id ? { ...x, unguarded: false } : x)) } };
    const short = Math.max(0, -freeOf(tried, who, data) + (tried.families[who].thisMonth.fightReserved ?? 0));
    const cost = short * (data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth);
    if (s.families[who].cash < cost) continue;
    let next = syncPayday(tried, who, data);
    if (short > 0) {
      const h = recruitAction(next, who, short, data);
      if (!h.ok) continue;
      next = h.state;
    }
    s = next;
  }
  return s;
}

export { trustMultiplier };
