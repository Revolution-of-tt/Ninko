// The rival family's turn (GDD v2.2 §10, rival.rules and rival.v10 in game-data.json).
//
// It staffs every ready business first (free), then re-reads the rule list from the top after
// every action and keeps going while a rule applies and it can afford it, up to
// rival.maxActionsPerMonth actions (99 = no limit). Actions = buy, build, convert, bribe.
// Hiring and fee changes are free. It never sells. With fights on (Stage 2) it also fights, keeps a
// war chest and dismisses free gang members above it (fights/rivalFights.ts).
// Every move goes through the same checked actions as the player, so it can't break a rule.
// No randomness: ties go to the first block in grid order.
//
// `ruleBasedTurn` lets either family play by these rules (used by the balance report's
// mirror matches); the game itself only uses it for the rival.

import type { Business, GameData } from '../data';
import { bribeAction, buildAction, buyBlockAction, setFeeLevelAction } from './actions';
import { isClosed, isReady, isUnlocked, needsStaff } from './blockRules';
import { fightStepAfter, fightStepBefore, reguardAll } from './fights/rivalFights';
import { convertAction, staffAction } from './landActions';
import type { GameState, Habits } from './state';
import type { Block, Owner } from './town';

/** Threshold of a rule in rival.rules, by priority (1–7). */
function threshold(data: GameData, priority: number): number {
  const rule = data.rival.rules.find((r) => r.priority === priority);
  if (!rule || rule.threshold === null) throw new Error(`rival.rules: priority ${priority} needs a threshold`);
  return rule.threshold;
}

/** Rule 1's and rule 2's numbers, unless this family has its own habits (balance report). */
function habitsOf(state: GameState, who: Owner, data: GameData): Habits {
  return state.habits[who] ?? { reserveMonths: threshold(data, 2), bribeAt: threshold(data, 1) };
}

/** Rule 2's reserve: N months of salaries (with the current gang). */
function reserve(state: GameState, who: Owner, data: GameData): number {
  return habitsOf(state, who, data).reserveMonths * state.families[who].gangMembers * data.gangMembers.salaryPerMonth;
}

/** A buy, build or convert is affordable if the cash left afterwards is at or above the reserve. */
function keepsReserve(after: GameState, who: Owner, data: GameData): boolean {
  return after.families[who].cash >= reserve(after, who, data);
}

// Start of its turn (free): staff the next ready business it can afford.
function tryStaff(state: GameState, who: Owner, data: GameData): GameState | null {
  if (!data.rival.v10.staffFirst) return null;
  for (const b of state.town.blocks) {
    // A business closed by a raid is restaffed when it reopens (Stage 2).
    if (b.owner !== who || !needsStaff(b, state.month, data) || isClosed(b, state.month)) continue;
    const r = staffAction(state, who, b.id, data, { hireMissing: true });
    if (r.ok) return r.state;
  }
  return null;
}

// Rule 1: Suspicion ≥ threshold and it has enough cash for the bribe.
function tryBribe(state: GameState, who: Owner, data: GameData): GameState | null {
  if (state.families[who].suspicion < habitsOf(state, who, data).bribeAt) return null;
  const r = bribeAction(state, who, data);
  return r.ok ? r.state : null;
}

/** Months a business started now would earn before the game ends. */
function earningMonths(state: GameState, business: Business, delay: number, data: GameData): number {
  return data.game.months - (state.month + delay + business.buildMonths) + 1;
}

/** Highest income first; skips locked types (early lock) and gambling dens while Trust is below rule 4's threshold. */
function businessChoices(state: GameState, who: Owner, data: GameData): Business[] {
  const lowTrust = state.families[who].trust < threshold(data, 4);
  return [...data.businesses]
    .filter((b) => isUnlocked(b.id, state.month, data) && !(lowTrust && b.id === 'gam'))
    .sort((a, b) => b.incomePerMonth - a.incomePerMonth);
}

// Rules 3–4: build the best affordable business that can still earn long enough,
// on an owned empty space (bonus first, then unwatched).
function tryBuild(state: GameState, who: Owner, data: GameData): GameState | null {
  const spaces = state.town.blocks
    .filter((b) => b.owner === who && b.zone === 'LOT' && !b.business)
    .sort((a, b) => Number(b.bonus) - Number(a.bonus) || Number(a.watched) - Number(b.watched));
  if (spaces.length === 0) return null;
  for (const business of businessChoices(state, who, data)) {
    if (earningMonths(state, business, 0, data) < data.rival.v10.minEarnMonthsToBuild) continue;
    const r = buildAction(state, who, spaces[0].id, business.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, data)) return r.state;
  }
  return null;
}

/** Rule 5 order: empty spaces (bonus, normal, watched), then Shops, then Village. Grid order inside. */
function buyOrder(block: Block): number {
  if (block.zone === 'LOT') return block.bonus ? 0 : block.watched ? 2 : 1;
  if (block.zone === 'SHO') return 3;
  if (block.zone === 'R') return 4;
  return 9;
}

// Rule 5: buy the first affordable free block in that order, hiring its guards.
function tryBuy(state: GameState, who: Owner, data: GameData): GameState | null {
  const candidates = state.town.blocks
    .filter((b) => b.owner === null && buyOrder(b) < 9)
    .sort((a, b) => buyOrder(a) - buyOrder(b));
  for (const block of candidates) {
    const r = buyBlockAction(state, who, block.id, data, { hireMissing: true });
    if (r.ok && keepsReserve(r.state, who, data)) return r.state;
  }
  return null;
}

// Only when no free block was affordable: its lowest-earning ready business (next-lowest if
// that one has no good upgrade) becomes the best affordable type that earns enough more.
function tryConvert(state: GameState, who: Owner, data: GameData): GameState | null {
  const { convertMinIncomeGain, convertMinEarnMonths } = data.rival.v10;
  const income = (b: Block) => data.businesses.find((x) => x.id === b.business!.type)!.incomePerMonth;
  const ready = state.town.blocks
    .filter((b) => b.owner === who && isReady(b, state.month, data))
    .sort((a, b) => income(a) - income(b) || Number(b.bonus) - Number(a.bonus));
  for (const block of ready) {
    for (const target of businessChoices(state, who, data)) {
      if (target.incomePerMonth < income(block) * convertMinIncomeGain) continue;
      if (earningMonths(state, target, data.converting.demolishMonths, data) < convertMinEarnMonths) continue;
      const r = convertAction(state, who, block.id, target.id, data, { hireMissing: true });
      if (r.ok && keepsReserve(r.state, who, data)) return r.state;
    }
  }
  return null;
}

// Rules 6–7: fees High at Trust ≥ threshold, Low at Trust ≤ threshold. Free (not an action).
function tryFees(state: GameState, who: Owner, data: GameData): GameState | null {
  const f = state.families[who];
  const level = f.trust >= threshold(data, 6) ? 'H' : f.trust <= threshold(data, 7) ? 'L' : null;
  if (!level || level === f.feeLevel) return null;
  const r = setFeeLevelAction(state, who, level, data);
  return r.ok ? r.state : null;
}

/** One step: the first rule that applies, from the top. null = nothing more to do this month. */
function nextStep(
  state: GameState,
  who: Owner,
  data: GameData,
  actionsLeft: boolean,
): { state: GameState; isAction: boolean } | null {
  const staffed = tryStaff(state, who, data);
  if (staffed) return { state: staffed, isAction: false };
  if (actionsLeft) {
    const bribed = tryBribe(state, who, data);
    if (bribed) return { state: bribed, isAction: true };
  }
  // Rule 2: below the reserve → do nothing else this month (save).
  if (state.families[who].cash < reserve(state, who, data)) return null;
  if (actionsLeft) {
    const next = tryBuild(state, who, data) ?? tryBuy(state, who, data) ?? tryConvert(state, who, data);
    if (next) return { state: next, isAction: true };
  }
  const fees = tryFees(state, who, data);
  return fees ? { state: fees, isAction: false } : null;
}

/** One family plays its month by the rival rules. */
export function ruleBasedTurn(state: GameState, who: Owner, data: GameData): GameState {
  if (state.over || state.families[who].lost) return state;
  let s = state;
  // Stage 2 fights: guards back, staff ready businesses, then the fight step and war chest (GDD §10).
  const fights = data.fights.enabled;
  if (fights) {
    s = reguardAll(s, who, data);
    for (let staffed = tryStaff(s, who, data); staffed; staffed = tryStaff(s, who, data)) s = staffed;
    s = fightStepBefore(s, who, data);
  }
  let actions = 0;
  // Safety net: every step staffs, buys, builds, converts, bribes or changes fees, so the loop ends well before this.
  for (let guard = 0; guard < 500; guard++) {
    const step = nextStep(s, who, data, actions < data.rival.maxActionsPerMonth);
    if (!step) break;
    s = step.state;
    if (step.isAction) actions++;
  }
  return fights ? fightStepAfter(s, who, data) : s;
}

export function rivalTurn(state: GameState, data: GameData): GameState {
  return ruleBasedTurn(state, 'rival', data);
}
