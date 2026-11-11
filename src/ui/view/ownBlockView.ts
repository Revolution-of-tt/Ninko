// The Sell, Staff and Convert parts of the Block panel, and the Street Report's "Ready to open"
// list (GDD v2.3 §23). Costs and refusals come from the engine, so a button always matches its move.

import type { Business, BusinessId, GameData } from '../../data';
import {
  convertAction,
  earningsEstimate,
  formatYen,
  isClosed,
  needsStaff,
  previewMove,
  salePrice,
  sellAction,
  staffAction,
  staffAllAction,
  type Block,
  type GameState,
  type MovePreview,
} from '../../engine';
import { businessName, gangMembersText, shareText } from './words';

const HIRE = { hireMissing: true };

/** Label for a move's button, with any hiring spelled out. */
export function moveLabel(action: string, p: MovePreview): string {
  if (!p.ok) return action;
  const hire = p.hires > 0 ? ` (incl. ${p.hires} new gang member${p.hires > 1 ? 's' : ''}, ${formatYen(p.hireCost)})` : '';
  return `${action} · ${formatYen(p.cost)}${hire}`;
}

/** The facts every Build and Convert row shares. */
export function businessFacts(state: GameState, block: Block, b: Business, data: GameData, delay = 0) {
  const gang = !data.staffing.onOpening || b.buildMonths + delay === 0 ? gangMembersText(b.gangMembers) : `${gangMembersText(b.gangMembers)} when it opens`;
  return {
    perMonth: `about ${formatYen(earningsEstimate(state, 'player', block, data, b.id))} a month`,
    gang,
    suspicion: `${b.riskTier.replace(/^\d+ · /, '')} risk · Suspicion ${b.suspicionPerMonth >= 0 ? '+' : ''}${b.suspicionPerMonth}/month`,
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

export interface ReadyToOpenView {
  items: { blockId: string; text: string; label: string; error: string | null }[];
  /** "Staff all", when more than one business is waiting. */
  all: { label: string; error: string | null } | null;
}

const shortCost = (p: MovePreview) => (p.ok && p.cost > 0 ? `Staff ${formatYen(p.cost)}` : 'Staff');

export function readyToOpen(state: GameState, data: GameData): ReadyToOpenView {
  // A business closed by a raid is left out until it reopens (staffing it now costs salaries for nothing).
  const waiting = state.town.blocks.filter((b) => b.owner === 'player' && needsStaff(b, state.month, data) && !isClosed(b, state.month));
  const items = waiting.map((b) => {
    const business = data.businesses.find((x) => x.id === b.business!.type)!;
    const preview = previewMove(state, 'player', staffAction(state, 'player', b.id, data, HIRE));
    return { blockId: b.id, text: `${business.name} on ${b.id} (needs ${business.gangMembers})`, label: shortCost(preview), error: preview.error };
  });
  if (waiting.length < 2) return { items, all: null };
  const all = previewMove(state, 'player', staffAllAction(state, 'player', data, HIRE));
  return { items, all: { label: all.ok && all.cost > 0 ? `Staff all · ${formatYen(all.cost)}` : 'Staff all', error: all.error } };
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
  /** This is what's here already. */
  current: boolean;
}

export function convertRows(state: GameState, block: Block, data: GameData): ConvertRow[] {
  const old = data.businesses.find((b) => b.id === block.business!.type)!;
  const fee = old.buildCost * data.converting.demolishFeeShareOfOldBuildCost;
  return data.businesses.map((b) => ({
    ...businessFacts(state, block, b, data, data.converting.demolishMonths),
    id: b.id,
    name: businessName(b.id, data),
    cost: formatYen(b.buildCost + fee),
    costNote: `${formatYen(b.buildCost)} build + ${formatYen(fee)} demolition`,
    opens: `Opens month ${state.month + data.converting.demolishMonths + b.buildMonths}`,
    current: b.id === old.id,
  }));
}

/** The confirm button for converting to the chosen business. */
export function convertPreview(state: GameState, blockId: string, type: BusinessId, data: GameData) {
  const preview = previewMove(state, 'player', convertAction(state, 'player', blockId, type, data, HIRE));
  const business = data.businesses.find((b) => b.id === type)!;
  const opens = state.month + data.converting.demolishMonths + business.buildMonths;
  const label = `${moveLabel(`Convert to ${business.name}`, preview)}${preview.ok ? ` · opens month ${opens}` : ''}`;
  return { preview, label };
}
