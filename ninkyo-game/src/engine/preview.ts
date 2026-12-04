// Result preview (S5a spec §3.4): every confirm shows what a move changes BEFORE it is pressed.
// previewAction runs the real checked action on the state you have now (states are never changed
// in place) and compares a few numbers before and after, so the preview can never disagree with
// the move itself. The UI runs its moves through runMove too, with the same PlayerMove.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import {
  bribeAction,
  buildAction,
  buyAndBuildAction,
  buyBlockAction,
  dismissAction,
  recruitAction,
  setFeeLevelAction,
  type ActionResult,
} from './actions';
import { businessData, businessSuspicion, isActiveTownBlock, isClosed } from './blockRules';
import { earningsEstimate } from './income';
import { cancelFightOrder, orderFight } from './fights/orderFight';
import { reguardAction } from './fights/reguard';
import { freeGangMembers } from './gangMembers';
import { convertAction, sellAction, staffAction, staffAllAction } from './landActions';
import { suspicionForecast, trustForecast } from './meterForecast';
import type { GameState } from './state';
import type { Owner } from './town';

export type PlayerMove =
  | { kind: 'buy'; blockId: string }
  | { kind: 'build'; blockId: string; type: BusinessId }
  | { kind: 'buyBuild'; blockId: string; type: BusinessId }
  | { kind: 'staff'; blockId: string }
  | { kind: 'staffAll' }
  | { kind: 'convert'; blockId: string; type: BusinessId }
  | { kind: 'sell'; blockId: string }
  | { kind: 'recruit'; count: number }
  | { kind: 'dismiss'; count: number }
  | { kind: 'fee'; level: FeeLevelId }
  | { kind: 'bribe' }
  | { kind: 'guard'; blockId: string }
  | { kind: 'attack'; blockId: string; fighters: number }
  | { kind: 'cancelAttack' };

export interface MoveOptions {
  /** Hire missing gang members as part of the move (the game's screens always do). */
  hireMissing?: boolean;
}

/** Runs one checked move. */
export function runMove(state: GameState, owner: Owner, move: PlayerMove, data: GameData, opts: MoveOptions = {}): ActionResult {
  const hire = { hireMissing: opts.hireMissing ?? false };
  switch (move.kind) {
    case 'buy': return buyBlockAction(state, owner, move.blockId, data, hire);
    case 'build': return buildAction(state, owner, move.blockId, move.type, data, hire);
    case 'buyBuild': return buyAndBuildAction(state, owner, move.blockId, move.type, data, hire);
    case 'staff': return staffAction(state, owner, move.blockId, data, hire);
    case 'staffAll': return staffAllAction(state, owner, data, hire);
    case 'convert': return convertAction(state, owner, move.blockId, move.type, data, hire);
    case 'sell': return sellAction(state, owner, move.blockId, data);
    case 'recruit': return recruitAction(state, owner, move.count, data);
    case 'dismiss': return dismissAction(state, owner, move.count, data);
    case 'fee': return setFeeLevelAction(state, owner, move.level, data);
    case 'bribe': return bribeAction(state, owner, data);
    case 'guard': return reguardAction(state, owner, move.blockId, data, hire);
    case 'attack': return orderFight(state, owner, move.blockId, move.fighters, data, hire);
    case 'cancelAttack': return cancelFightOrder(state, owner);
  }
}

/** The numbers a preview compares. */
export interface PreviewNumbers {
  cash: number;
  /** Free gang members (ordered fighters still count: they defend at home). */
  free: number;
  /** Suspicion and Trust at the end of this month, if nothing else changes (top-bar forecast). */
  suspicionNext: number;
  trustNext: number;
  /** Per month once everything you own is open: business income + Village fees + Shops rent. */
  incomePerMonth: number;
  /** Per month once everything you own is open: business Suspicion (watched ×1.5 included). */
  suspicionPerMonth: number;
  /** Per month once everything you own is open: business Trust + Village fee Trust. */
  trustPerMonth: number;
}

export interface ActionPreview {
  ok: boolean;
  /** Why the move is refused (then before = after). */
  error: string | null;
  before: PreviewNumbers;
  after: PreviewNumbers;
  /** after − before, field by field. */
  change: PreviewNumbers;
}

/** Numbers for one family. A closed block counts as not earning (it reopens later). */
export function previewNumbers(state: GameState, owner: Owner, data: GameData): PreviewNumbers {
  const f = state.families[owner];
  const feeTrust = data.protectionFees.levels.find((l) => l.id === f.feeLevel)?.trustPerBlockPerMonth ?? 0;
  let incomePerMonth = 0;
  let suspicionPerMonth = 0;
  let trustPerMonth = 0;
  for (const block of state.town.blocks) {
    if (block.owner !== owner) continue;
    const business = businessData(block, data);
    if (business) {
      if (isClosed(block, state.month)) continue;
      incomePerMonth += earningsEstimate(state, owner, block, data, business.id);
      suspicionPerMonth += businessSuspicion(block, data);
      trustPerMonth += business.trustPerMonth;
    } else if ((block.zone === 'R' || block.zone === 'SHO') && isActiveTownBlock(block, state.month)) {
      incomePerMonth += earningsEstimate(state, owner, block, data);
      if (block.zone === 'R') trustPerMonth += feeTrust;
    }
  }
  return {
    cash: f.cash,
    free: freeGangMembers(state.town, owner, f.gangMembers, data),
    suspicionNext: suspicionForecast(state, owner, data).next,
    trustNext: trustForecast(state, owner, data).next,
    incomePerMonth,
    suspicionPerMonth,
    trustPerMonth,
  };
}

function diff(a: PreviewNumbers, b: PreviewNumbers): PreviewNumbers {
  const out = {} as PreviewNumbers;
  for (const k of Object.keys(a) as (keyof PreviewNumbers)[]) out[k] = b[k] - a[k];
  return out;
}

/** What a move would change. Never changes `state`. */
export function previewAction(
  state: GameState,
  move: PlayerMove,
  data: GameData,
  owner: Owner = 'player',
  opts: MoveOptions = { hireMissing: true },
): ActionPreview {
  const before = previewNumbers(state, owner, data);
  const result = runMove(state, owner, move, data, opts);
  if (!result.ok) return { ok: false, error: result.error, before, after: before, change: diff(before, before) };
  const after = previewNumbers(result.state, owner, data);
  return { ok: true, error: null, before, after, change: diff(before, after) };
}
