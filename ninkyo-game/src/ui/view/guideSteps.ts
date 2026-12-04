// The guided first game (S5a spec §2.3) as plain functions: which step shows, what it points at,
// and when it is done. A step is done when the GAME STATE shows it, and a step whose action was
// already done earlier is skipped. S5d: the three TIMED steps (nothing to click) also have a
// "Got it" button (designer-approved exception to "never a Next button"). Tested in guideSteps.test.ts.

import type { GameData } from '../../data';
import { blockPrice, buildAction, formatYen, freeGangMembers, needsStaff, sharesSide, type Block, type GameState } from '../../engine';
import { guideSettings, guideText, type GuideNumbers, type GuideStepId } from '../text/guide';
import { buildPreview } from './blockPanelView';
import { stallUpgradeFee } from './greyView';
import { businessName, zoneTileName } from './words';

export type GuideScreen = 'title' | 'coinflip' | 'replay' | 'street' | 'main' | 'streetLife' | 'monthReport' | 'end';

export interface GuideContext {
  state: GameState;
  screen: GuideScreen;
  /** The block whose panel is open. */
  selected: string | null;
  /** The side panel tab showing (when no block is selected). */
  tab: string;
  data: GameData;
}

/** What the pulse and arrow point at: `guide` = data-guide names (first one on screen wins), `tile` = a map tile. */
export interface GuideTarget {
  guide: string[];
  tile: string | null;
  /** Also outlined, without the arrow (e.g. Cash during step 1). */
  also: string[];
}

export interface GuideStepView {
  id: GuideStepId;
  text: string;
  target: GuideTarget;
  /** 1-based, for "Step 3 of 10". */
  number: number;
  total: number;
  /** S5c: optional stall hint under the line, with the Empty space it means (outlined, no arrow). Never blocks. */
  hint: { text: string; tile: string } | null;
  /** S5d: an explain-only step with a "Got it" button (the TIMED steps). */
  gotIt: boolean;
}

/** The ten numbered steps, in order (the farewell line comes after them). */
export const GUIDE_STEPS: GuideStepId[] = ['payday', 'pickSpace', 'build', 'recruit', 'endMonth', 'staff', 'fees', 'suspicion', 'defense', 'bigger'];
/** One-month information steps: they show in their month even if an earlier step still waits. */
export const TIMED: GuideStepId[] = ['suspicion', 'defense', 'bigger'];

const target = (guide: string[] = [], tile: string | null = null, also: string[] = []): GuideTarget => ({ guide, tile, also });

const yourBlocks = (s: GameState) => s.town.blocks.filter((b) => b.owner === 'player');
const yourBusinesses = (s: GameState) => yourBlocks(s).filter((b) => b.business !== null);
const ownsBusiness = (s: GameState) => yourBusinesses(s).length > 0;
const hasOpenBusiness = (s: GameState) => yourBusinesses(s).some((b) => b.business!.staffed);

/** Free gang members left once every business you own is staffed. */
export function freeAfterOpening(state: GameState, data: GameData): number {
  const waiting = yourBusinesses(state)
    .filter((b) => !b.business!.staffed)
    .reduce((sum, b) => sum + (data.businesses.find((x) => x.id === b.business!.type)?.gangMembers ?? 0), 0);
  return freeGangMembers(state.town, 'player', state.families.player.gangMembers, data) - waiting;
}

/** You chose a fee level at least once this game (any level counts). */
function feeChosen(state: GameState): boolean {
  const logs = [state.families.player.thisMonth.log, ...state.history.player.map((r) => r.log)];
  return logs.some((log) => log.some((e) => e.kind === 'fee'));
}

const isEmptySpace = (b: Block | undefined) => b !== undefined && b.zone === 'LOT' && b.business === null && b.owner !== 'rival';

/**
 * The Empty space step 2 points at: a free one you can afford with the suggested business,
 * a bonus space first, never a watched one if another is free; else the cheapest free one.
 * Recomputed every time, so it re-targets when the rival takes it.
 */
export function guideSpace(state: GameState, data: GameData): Block | null {
  const free = state.town.blocks.filter((b) => b.zone === 'LOT' && b.owner === null);
  if (free.length === 0) return null;
  const build = data.businesses.find((b) => b.id === guideSettings.suggestedBusiness)?.buildCost ?? 0;
  const cash = state.families.player.cash;
  const price = (b: Block) => blockPrice(b, data, state);
  const affordable = free.filter((b) => price(b) + build <= cash);
  const pool = affordable.length > 0 ? affordable : free;
  const score = (b: Block) => (b.bonus ? 0 : 2) + (b.watched ? 1 : 0);
  return [...pool].sort((a, b) => score(a) - score(b) || price(a) - price(b) || a.id.localeCompare(b.id))[0];
}

/**
 * S5d: what the bigger business (step 10) costs on the Empty space you have selected, else on the
 * space the guide would pick: the same engine check as the Block panel's "Not enough cash: this
 * costs …" (buildPreview), run once with your real cash (can you afford it?) and once with the cash
 * check out of the way (the full cost: land + build + hires). Null if there is no Empty space.
 */
export function biggerCheck(state: GameState, data: GameData, selected: string | null): { cost: number; affordable: boolean } | null {
  const type = biggerType(data);
  if (!type) return null;
  const sel = state.town.blocks.find((b) => b.id === selected);
  const space = sel && sel.zone === 'LOT' && sel.business === null && sel.owner !== 'rival' ? sel : guideSpace(state, data);
  if (!space) return null;
  const now = buildPreview(state, space.id, type as never, data).preview;
  const p = state.families.player;
  const rich = { ...state, families: { ...state.families, player: { ...p, cash: Number.MAX_SAFE_INTEGER } } };
  const full = buildPreview(rich, space.id, type as never, data).preview;
  // Only "can't afford" counts: if the move fails for another reason too, the usual line stays.
  return { cost: full.ok ? full.cost : 0, affordable: now.ok || !full.ok };
}

const biggerType = (data: GameData) => data.businesses.find((b) => (data.unlock[b.id] ?? 1) > 1)?.id ?? null;

function landmarkNear(block: Block | null, state: GameState, data: GameData): string {
  if (!block?.bonus) return '';
  const near = state.town.blocks.find((b) => (b.zone === 'STN' || b.zone === 'SHR') && sharesSide(block, b));
  return near ? zoneTileName(near.zone, data) : '';
}

export function guideNumbers(ctx: GuideContext): GuideNumbers {
  const { state, data } = ctx;
  const first = yourBusinesses(state)[0];
  const type = first?.business?.type ?? guideSettings.suggestedBusiness;
  const staff = data.businesses.find((b) => b.id === type)?.gangMembers ?? 0;
  const bigger = data.businesses.find((b) => (data.unlock[b.id] ?? 1) > 1);
  const check = biggerCheck(state, data, ctx.selected);
  return {
    landmark: landmarkNear(guideSpace(state, data), state, data),
    business: businessName(type as never, data),
    staff,
    recruit: Math.max(1, 1 - freeAfterOpening(state, data)),
    raidAt: data.suspicion.raidAt,
    warnAt: data.suspicion.warnAt,
    response: data.fights.response,
    closeMonths: data.fights.closeMonths,
    months: data.game.months,
    trustLoseAt: data.trust.loseAt,
    biggerBusiness: bigger?.name ?? '',
    biggerCost: formatYen(check?.cost ?? 0),
    stallUpgrade: formatYen(stallUpgradeFee(data)),
  };
}

/** The month a step belongs to (it can show from then on; timed steps only in that month). */
const STEP_MONTH: Record<GuideStepId, number> = {
  payday: 1, pickSpace: 1, build: 1, recruit: 1, endMonth: 1, staff: 2, fees: 2, suspicion: 3, defense: 3, bigger: 4, farewell: 5,
};

/** Is the step done (or no longer needed)? Pure state checks. */
export function stepDone(id: GuideStepId, ctx: GuideContext): boolean {
  const { state, screen, selected, data } = ctx;
  const m = state.month;
  switch (id) {
    case 'payday': return m > 1 || screen === 'main';
    case 'pickSpace': return ownsBusiness(state) || isEmptySpace(state.town.blocks.find((b) => b.id === selected));
    case 'build': return ownsBusiness(state);
    // Only once you own a business: 1 must stay free after it opens (designer, S5a answer 1).
    case 'recruit': return ownsBusiness(state) && (freeAfterOpening(state, data) >= 1 || state.families.player.thisMonth.recruited > 0);
    case 'endMonth': return m > 1;
    case 'staff': return hasOpenBusiness(state);
    case 'fees': return feeChosen(state);
    case 'suspicion': return m > 3 || (m === 3 && screen === 'main');
    case 'defense': return m > 3;
    case 'bigger': return m > 4;
    case 'farewell': return m > 5;
  }
}

/** Can the step show on this screen now? */
function stepActive(id: GuideStepId, ctx: GuideContext): boolean {
  const { state, screen } = ctx;
  if (state.month < STEP_MONTH[id] || state.over) return false;
  if (id === 'payday' || id === 'suspicion') return screen === 'street';
  if (id === 'staff' || id === 'bigger' || id === 'farewell') return screen === 'street' || screen === 'main';
  return screen === 'main';
}

function stepTarget(id: GuideStepId, ctx: GuideContext): GuideTarget {
  const { state, data, selected, tab, screen } = ctx;
  const space = guideSpace(state, data);
  const sel = state.town.blocks.find((b) => b.id === selected);
  switch (id) {
    case 'payday': return target(['start-planning'], null, ['cash']);
    case 'pickSpace': return target([], space?.id ?? null);
    case 'build':
      return isEmptySpace(sel) ? target(['build-confirm', `row-${guideSettings.suggestedBusiness}`]) : target([], space?.id ?? null);
    case 'recruit': return target(['recruit-confirm', 'recruit']);
    case 'endMonth': return target(['end-month']);
    case 'staff': {
      const ready = yourBusinesses(state).find((b) => needsStaff(b, state.month, data));
      if (!ready) return target();
      if (screen === 'street') return target([`staff-${ready.id}`]);
      return selected === ready.id ? target(['staff']) : target([], ready.id);
    }
    case 'fees': return selected === null && tab === 'Fees' ? target(['fee-L']) : target(['tab-Fees']);
    case 'suspicion': return target(['suspicion']);
    case 'defense': return target(['free']);
    // The row only, never the Buy button (S5d: so a "Save up" step doesn't point at a refused Buy).
    case 'bigger': return target([`row-${biggerType(data) ?? 'ent'}`]);
    case 'farewell': return target();
  }
}

/** S5d: step 10 says "Save up" when you can't afford the bigger business. */
function biggerSave(ctx: GuideContext): boolean {
  const check = biggerCheck(ctx.state, ctx.data, ctx.selected);
  return check !== null && !check.affordable;
}

/**
 * S5c guide step 3 hint: once you own a business, another Empty space of yours with nothing on it
 * where you can't afford the suggested business (with its hires). Null otherwise.
 */
export function stallHintSpace(state: GameState, data: GameData): Block | null {
  if (!ownsBusiness(state)) return null;
  const spaces = yourBlocks(state).filter((b) => b.zone === 'LOT' && b.business === null);
  return spaces.find((b) => !buildAction(state, 'player', b.id, guideSettings.suggestedBusiness as never, data, { hireMissing: true }).ok) ?? null;
}

function stallHint(id: GuideStepId, ctx: GuideContext): GuideStepView['hint'] {
  if (GUIDE_STEPS.indexOf(id) < GUIDE_STEPS.indexOf('build')) return null;
  const space = stallHintSpace(ctx.state, ctx.data);
  return space ? { text: guideText.stallHint(guideNumbers(ctx)), tile: space.id } : null;
}

/**
 * The step to show now, or null. `done` = steps already finished in this game (a step stays done
 * even if its check would fail later, e.g. free gang members used up after staffing).
 */
export function currentGuideStep(ctx: GuideContext, done: ReadonlySet<GuideStepId>): GuideStepView | null {
  const open = (id: GuideStepId) => !done.has(id) && !stepDone(id, ctx) && stepActive(id, ctx);
  const timed = TIMED.find(open);
  const id = timed ?? GUIDE_STEPS.find(open) ?? (open('farewell') ? 'farewell' : undefined);
  if (!id) return null;
  return {
    id,
    text: id === 'bigger' && biggerSave(ctx) ? guideText.biggerSave(guideNumbers(ctx)) : guideText.steps[id](guideNumbers(ctx)),
    target: stepTarget(id, ctx),
    number: id === 'farewell' ? GUIDE_STEPS.length : GUIDE_STEPS.indexOf(id) + 1,
    total: GUIDE_STEPS.length,
    hint: id === 'farewell' ? null : stallHint(id, ctx),
    gotIt: TIMED.includes(id),
  };
}

/** Adds every step whose check passes now (call on every change). Timed steps finish when their month ends. */
export function markDoneSteps(ctx: GuideContext, done: ReadonlySet<GuideStepId>): Set<GuideStepId> {
  const next = new Set(done);
  for (const id of [...GUIDE_STEPS, 'farewell' as const]) if (stepDone(id, ctx)) next.add(id);
  return next;
}

/** S5d: "Got it" on a TIMED step: it joins the done steps (guide progress) and never comes back this game. */
export function gotItStep(id: GuideStepId, done: ReadonlySet<GuideStepId>): Set<GuideStepId> {
  return TIMED.includes(id) ? new Set([...done, id]) : new Set(done);
}

/** The guide is over: every step done (or the farewell dismissed). */
export function guideFinished(done: ReadonlySet<GuideStepId>): boolean {
  return done.has('farewell');
}
