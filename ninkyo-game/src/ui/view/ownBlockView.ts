// The Sell, Staff and Convert parts of the Block panel, and the Street Report's "Ready to open"
// list (GDD v2.3 §23). Costs and refusals come from the engine, so a button always matches its move.

import type { Business, BusinessId, GameData } from '../../data';
import {
  convertAction,
  earningsEstimate,
  formatYen,
  freeGangMembers,
  isClosed,
  isUnlocked,
  needsStaff,
  paybackMonths,
  unlockMonth,
  previewMove,
  salePrice,
  sellAction,
  staffAction,
  staffAllAction,
  type Block,
  type GameState,
  type MovePreview,
} from '../../engine';
import { greyRowTag } from './greyView';
import { businessName, gangMembersText, shareText } from './words';

const HIRE = { hireMissing: true };

/** Label for a move's button, with any hiring spelled out. */
export function moveLabel(action: string, p: MovePreview): string {
  if (!p.ok) return action;
  const hire = p.hires > 0 ? ` (incl. ${p.hires} new gang member${p.hires > 1 ? 's' : ''}, ${formatYen(p.hireCost)})` : '';
  return `${action} · ${formatYen(p.cost)}${hire}`;
}

export function openingText(month: number, monthsToBuild: number, data: GameData): string {
  if (monthsToBuild === 0) return 'Opens this month';
  const when = `month ${month + monthsToBuild}`;
  return data.staffing.onOpening ? `Ready ${when} · staff to open` : `Opens ${when}`;
}

/** "Pays back in ~4 months on land you own" (engine paybackMonths; same income as "about ¥/month"). */
function paybackText(state: GameState, block: Block, b: Business, data: GameData, extraCost: number): string {
  const months = paybackMonths(state, 'player', block, b.id, data, extraCost);
  if (months === null) return "Doesn't pay back: it earns less than its salaries";
  const n = Math.max(1, Math.round(months));
  return `Pays back in ~${n} month${n === 1 ? '' : 's'} on land you own`;
}

/** The facts every Build and Convert row shares. `extraCost`: a convert's demolition fee, counted in the payback. */
export function businessFacts(state: GameState, block: Block, b: Business, data: GameData, delay = 0, extraCost = 0) {
  const gang = !data.staffing.onOpening || b.buildMonths + delay === 0 ? gangMembersText(b.gangMembers) : `${gangMembersText(b.gangMembers)} when it opens`;
  const income = earningsEstimate(state, 'player', block, data, b.id);
  return {
    perMonth: `about ${formatYen(income)} a month`,
    /** S5a short row facts: "¥2,080/mo", "needs 2", Suspicion number. */
    perMonthShort: `${formatYen(income)}/mo`,
    gangShort: `needs ${b.gangMembers}`,
    suspicionPerMonth: b.suspicionPerMonth,
    gang,
    suspicion: `${b.riskTier.replace(/^\d+ · /, '')} risk · Suspicion ${b.suspicionPerMonth >= 0 ? '+' : ''}${b.suspicionPerMonth}/month`,
    payback: paybackText(state, block, b, data, extraCost),
    /** S5c: "×1.2 Port" when this business gets the grey-block bonus here ("about ¥X" includes it). */
    greyTag: greyRowTag(state, block, b.id, data),
    /** S5c: a short line shown on the row (the Build panel's stall row), or null. */
    note: null as string | null,
    /** Early lock: "Available from month 4", or null when it can be started now. */
    locked: isUnlocked(b.id, state.month, data) ? null : `Available from month ${unlockMonth(b.id, data)}`,
  };
}

// ---------- Sell ----------

export interface SellOption {
  ok: boolean;
  error: string | null;
  label: string;
  note: string;
}

export function sellOption(state: GameState, block: Block, data: GameData): SellOption {
  const result = sellAction(state, 'player', block.id, data);
  const price = salePrice(block, state, data);
  const fee = data.selling.agentFee;
  const note =
    block.bought?.month === state.month
      ? `Returns ${formatYen(price)}: price paid − ${shareText(fee)}`
      : `Price ${formatYen(price / (1 - fee))} − ${shareText(fee)} fee · land prices drop back one step after a sale`;
  return {
    ok: result.ok,
    error: result.ok ? null : result.error,
    label: `Sell · ${formatYen(price)}${block.business ? ' (the business is lost)' : ''}`,
    note,
  };
}

// ---------- Staff ----------

export interface StaffOption {
  preview: MovePreview;
  label: string;
  note: string;
}

function staffLabel(p: MovePreview, needed: number): string {
  return p.ok && p.cost === 0 ? `Staff (${gangMembersText(needed)})` : moveLabel('Staff', p);
}

export function staffOption(state: GameState, block: Block, data: GameData): StaffOption | null {
  if (!needsStaff(block, state.month, data)) return null;
  const business = data.businesses.find((b) => b.id === block.business!.type)!;
  const preview = previewMove(state, 'player', staffAction(state, 'player', block.id, data, HIRE));
  return { preview, label: staffLabel(preview, business.gangMembers), note: "It opens now and pays this month's income." };
}

// ---------- Ready to open (Street Report) ----------

export interface StaffAllView {
  /** "Staff all · ¥1,200" */
  label: string;
  error: string | null;
  /** Shown before confirming: "Staffs 2 businesses · hires 3 (¥1,200) · leaves you 0 free". */
  confirm: string;
}

export interface ReadyToOpenView {
  items: { blockId: string; businessId: BusinessId; text: string; label: string; error: string | null }[];
  /** "Staff all", when any business is waiting. */
  all: StaffAllView | null;
}

const shortCost = (p: MovePreview) => (p.ok && p.cost > 0 ? `Staff ${formatYen(p.cost)}` : 'Staff');

export function readyToOpen(state: GameState, data: GameData): ReadyToOpenView {
  // A business closed by an attack is left out until it reopens (staffing it now costs salaries for nothing).
  const waiting = state.town.blocks.filter((b) => b.owner === 'player' && needsStaff(b, state.month, data) && !isClosed(b, state.month));
  const items = waiting.map((b) => {
    const business = data.businesses.find((x) => x.id === b.business!.type)!;
    const preview = previewMove(state, 'player', staffAction(state, 'player', b.id, data, HIRE));
    return {
      blockId: b.id,
      businessId: business.id,
      text: `${business.name} on ${b.id} (needs ${business.gangMembers})`,
      label: shortCost(preview),
      error: preview.error,
    };
  });
  if (waiting.length === 0) return { items, all: null };
  return { items, all: staffAllView(state, waiting.length, data) };
}

/** "Staff all": staffs every ready business from free gang members and hires the rest (GDD v3.1 §23). */
function staffAllView(state: GameState, count: number, data: GameData): StaffAllView {
  const result = staffAllAction(state, 'player', data, HIRE);
  const p = previewMove(state, 'player', result);
  const label = p.ok && p.cost > 0 ? `Staff all · ${formatYen(p.cost)}` : 'Staff all';
  if (!result.ok) return { label, error: p.error, confirm: '' };
  const left = freeGangMembers(result.state.town, 'player', result.state.families.player.gangMembers, data);
  const what = count === 1 ? 'Staffs 1 business' : `Staffs ${count} businesses`;
  const hires = p.hires > 0 ? `hires ${p.hires} (${formatYen(p.hireCost)})` : 'no hiring';
  return { label, error: null, confirm: `${what} · ${hires} · leaves you ${left} free` };
}

// ---------- Convert ----------

export interface ConvertRow {
  id: BusinessId;
  name: string;
  cost: string;
  costNote: string;
  perMonth: string;
  opens: string;
  gang: string;
  suspicion: string;
  payback: string;
  locked: string | null;
  perMonthShort: string;
  gangShort: string;
  suspicionPerMonth: number;
  greyTag: string | null;
  note: string | null;
  /** This is what's here already. */
  current: boolean;
}

export function convertRows(state: GameState, block: Block, data: GameData): ConvertRow[] {
  const old = data.businesses.find((b) => b.id === block.business!.type)!;
  const fee = old.buildCost * data.converting.demolishFeeShareOfOldBuildCost;
  return data.businesses.map((b) => ({
    ...businessFacts(state, block, b, data, data.converting.demolishMonths, fee),
    id: b.id,
    name: businessName(b.id, data),
    cost: formatYen(b.buildCost + fee),
    costNote: `${formatYen(b.buildCost)} build + ${formatYen(fee)} demolition`,
    opens: openingText(state.month, data.converting.demolishMonths + b.buildMonths, data),
    current: b.id === old.id,
  }));
}

/** The confirm button for converting to the chosen business. */
export function convertPreview(state: GameState, blockId: string, type: BusinessId, data: GameData) {
  const preview = previewMove(state, 'player', convertAction(state, 'player', blockId, type, data, HIRE));
  const business = data.businesses.find((b) => b.id === type)!;
  const label = moveLabel(`Convert to ${business.name}`, preview);
  return { preview, label };
}
