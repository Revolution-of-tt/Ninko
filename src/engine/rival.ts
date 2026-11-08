// The rival family's turn (GDD v1.8 §10, rival.rules in game-data.json).
//
// It re-reads the rule list from the top after every action and keeps going while a rule
// applies and it can afford it, up to rival.maxActionsPerMonth actions (99 = no limit).
// Actions = buy, build, bribe. Hiring (part of buy/build) and fee changes are free.
// Every move goes through the same checked actions as the player, so it can't break a rule.
// No randomness: ties go to the first block in grid order.
//
// `ruleBasedTurn` lets either family play by these rules (used by the balance report's
// mirror matches); the game itself only uses it for the rival.

import type { Business, GameData } from '../data';
import { bribeAction, buildAction, buyBlockAction, setFeeLevelAction } from './actions';
import { forecast } from './forecast';
import type { GameState } from './state';
import type { Block, Owner } from './town';

/** Threshold of a rule in rival.rules, by priority (1–7). */
function threshold(data: GameData, priority: number): number {
  const rule = data.rival.rules.find((r) => r.priority === priority);
  if (!rule || rule.threshold === null) throw new Error(`rival.rules: priority ${priority} needs a threshold`);
  return rule.threshold;
}

/** Rule 2's reserve: N months of salaries (with the current gang). */
function reserve(state: GameState, who: Owner, data: GameData): number {
  return threshold(data, 2) * state.families[who].gangMembers * data.gangMembers.salaryPerMonth;
}

const monthEndCash = (state: GameState, who: Owner, data: GameData) => forecast(state, who, data).cashAtMonthEnd;

/** A buy or build is affordable if month-end cash stays at or above the reserve afterwards. */
function keepsReserve(after: GameState, who: Owner, data: GameData): boolean {
  return monthEndCash(after, who, data) >= reserve(after, who, data);
}

// Rule 1: Suspicion ≥ threshold and it can afford a bribe (month-end cash ≥ ¥0 is enough).
function tryBribe(state: GameState, who: Owner, data: GameData): GameState | null {
  if (state.families[who].suspicion < threshold(data, 1)) return null;
  const r = bribeAction(state, who, data);
  return r.ok ? r.state : null;
}

/** Highest income first; skips gambling dens while Trust is below rule 4's threshold. */
function businessChoices(state: GameState, who: Owner, data: GameData): Business[] {
  const lowTrust = state.families[who].trust < threshold(data, 4);
  return [...data.businesses]
    .filter((b) => !(lowTrust && b.id === 'gam'))
    .sort((a, b) => b.incomePerMonth - a.incomePerMonth);
}

// Rules 3–4: build the best affordable business on an owned empty space (bonus first, then unwatched).
function tryBuild(state: GameState, who: Owner, data: GameData): GameState | null {
  const spaces = state.town.blocks
    .filter((b) => b.owner === who && b.zone === 'LOT' && !b.business)
    .sort((a, b) => Number(b.bonus) - Number(a.bonus) || Number(a.watched) - Number(b.watched));
  if (spaces.length === 0) return null;
  for (const business of businessChoices(state, who, data)) {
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
  if (actionsLeft) {
    const bribed = tryBribe(state, who, data);
    if (bribed) return { state: bribed, isAction: true };
  }
  // Rule 2: below the reserve → do nothing else this month (save).
  if (monthEndCash(state, who, data) < reserve(state, who, data)) return null;
  if (actionsLeft) {
    const next = tryBuild(state, who, data) ?? tryBuy(state, who, data);
    if (next) return { state: next, isAction: true };
  }
  const fees = tryFees(state, who, data);
  return fees ? { state: fees, isAction: false } : null;
}

/** One family plays its month by the rival rules. */
export function ruleBasedTurn(state: GameState, who: Owner, data: GameData): GameState {
  if (state.over || state.families[who].lost) return state;
  let s = state;
  let actions = 0;
  // Safety net: every step buys, builds, bribes or changes fees, so the loop always ends well before this.
  for (let guard = 0; guard < 500; guard++) {
    const step = nextStep(s, who, data, actions < data.rival.maxActionsPerMonth);
    if (!step) break;
    s = step.state;
    if (step.isAction) actions++;
  }
  return s;
}

export function rivalTurn(state: GameState, data: GameData): GameState {
  return ruleBasedTurn(state, 'rival', data);
}
