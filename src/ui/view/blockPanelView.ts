// What the Block panel shows for the selected block (screens.md §4).
// Costs and refusals come from the engine (previewMove), so the button always matches.

import type { BusinessId, GameData } from '../../data';
import {
  blockPrice,
  buildAction,
  buyAndBuildAction,
  buyBlockAction,
  earningsEstimate,
  formatYen,
  isOpen,
  needsStaff,
  previewMove,
  sharesSide,
  blockDistance,
  type Block,
  type GameState,
  type MovePreview,
} from '../../engine';
import { businessFacts, convertRows, moveLabel, sellOption, staffOption, type ConvertRow, type SellOption, type StaffOption } from './ownBlockView';
import { tileView } from './tileView';
import { blockEffectText, businessName, gangMembersText, guardsText, multiplierText } from './words';

const HIRE = { hireMissing: true };

export interface BusinessRow {
  id: BusinessId;
  name: string;
  cost: string;
  perMonth: string;
  opens: string;
  gang: string;
  suspicion: string;
}

export interface BlockPanelView {
  title: string;
  badges: { text: string; kind: 'bonus' | 'watched' | 'effect' }[];
  /** 'buy' = free Village/Shops; 'buyBuild' = free Empty space; 'build' = your Empty space; 'business' = your business; 'info' = anything else. */
  mode: 'buy' | 'buyBuild' | 'build' | 'business' | 'info';
  buy: { price: string; guards: string; earns: string | null; preview: MovePreview; label: string } | null;
  businesses: BusinessRow[];
  info: string[];
  sell: SellOption | null;
  staff: StaffOption | null;
  convert: ConvertRow[];
}

function guardsFor(block: Block, data: GameData): number {
  if (block.zone === 'HQ') return data.start.hqGuards;
  return data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
}

function nextTo(block: Block, state: GameState, codes: string[], near: (a: Block, b: Block) => boolean, data: GameData) {
  const names = state.town.blocks
    .filter((b) => codes.includes(b.zone) && near(block, b))
    .map((b) => data.town.zones.find((z) => z.code === b.zone)?.name ?? b.zone);
  return [...new Set(names)].join(' and ');
}

function badges(block: Block, state: GameState, data: GameData): BlockPanelView['badges'] {
  const out: BlockPanelView['badges'] = [];
  const effect = blockEffectText(block.zone, data);
  if (effect) out.push({ kind: 'effect', text: effect });
  if (block.bonus) {
    const by = nextTo(block, state, ['STN', 'SHR'], sharesSide, data);
    out.push({ kind: 'bonus', text: `Bonus · next to the ${by} · ${multiplierText(data.bonusSpace.incomeMultiplier)} income` });
  }
  if (block.watched) {
    const by = nextTo(block, state, ['KOB'], (a, b) => blockDistance(a, b) === 1, data);
    out.push({ kind: 'watched', text: `Watched · near the ${by} · Suspicion ${multiplierText(data.watchedSpace.suspicionMultiplier)}` });
  }
  return out;
}

function businessRows(state: GameState, block: Block, data: GameData): BusinessRow[] {
  return data.businesses.map((b) => ({
    ...businessFacts(state, block, b, data),
    id: b.id,
    name: businessName(b.id, data),
    cost: formatYen(b.buildCost),
    opens: b.buildMonths === 0 ? 'Opens this month' : b.buildMonths === 1 ? 'Opens in 1 month' : `Opens in ${b.buildMonths} months`,
  }));
}

/** The confirm button for building (or buying + building) the chosen business. */
export function buildPreview(state: GameState, blockId: string, type: BusinessId, data: GameData) {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const free = block.owner === null;
  const result = free
    ? buyAndBuildAction(state, 'player', blockId, type, data, HIRE)
    : buildAction(state, 'player', blockId, type, data, HIRE);
  const preview = previewMove(state, 'player', result);
  const name = businessName(type, data);
  return { preview, label: moveLabel(free ? `Buy + build ${name}` : `Build ${name}`, preview) };
}

function infoLines(block: Block, state: GameState, data: GameData): string[] {
  const owner = block.owner === 'player' ? 'Yours' : block.owner === 'rival' ? 'The rival’s' : 'Nobody’s';
  const lines = [`Owner: ${owner}`];
  const zone = data.town.zones.find((z) => z.code === block.zone);
  if (block.business) {
    const b = data.businesses.find((x) => x.id === block.business!.type)!;
    lines.push(`Business: ${b.name}`, gangMembersText(b.gangMembers));
    if (needsStaff(block, state.month, data)) lines.push('Ready to open: waiting for staff');
    else if (!isOpen(block, state.month, data)) lines.push(tileView(block, state, data).subline);
  } else if (block.owner) {
    lines.push(`Guards: ${guardsText(guardsFor(block, data))}`);
  }
  if (!zone?.canTake && zone?.role) lines.push(zone.role);
  return lines;
}

export function blockPanelView(state: GameState, blockId: string, data: GameData): BlockPanelView {
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const zone = data.town.zones.find((z) => z.code === block.zone);
  const zoneName = block.zone === 'HQ' ? 'Headquarters' : (zone?.name ?? block.zone);
  const base = { title: `${block.id} · ${zoneName}`, badges: badges(block, state, data), businesses: [] as BusinessRow[], info: [] as string[], sell: null, staff: null, convert: [] as ConvertRow[] };

  if (block.owner === null && zone?.canTake) {
    const preview = previewMove(state, 'player', buyBlockAction(state, 'player', blockId, data, HIRE));
    const earns = zone.canBuild ? null : `about ${formatYen(earningsEstimate(state, 'player', block, data))} a month`;
    return {
      ...base,
      mode: zone.canBuild ? 'buyBuild' : 'buy',
      buy: {
        price: formatYen(blockPrice(block, data, state)),
        guards: guardsText(guardsFor(block, data)),
        earns,
        preview,
        label: moveLabel('Buy', preview),
      },
      businesses: zone.canBuild ? businessRows(state, block, data) : [],
    };
  }
  if (block.owner === 'player' && zone?.canBuild && !block.business) {
    return { ...base, mode: 'build', buy: null, businesses: businessRows(state, block, data), sell: sellOption(state, block, data) };
  }
  if (block.owner === 'player' && block.business) {
    return {
      ...base,
      title: `${block.id} · ${tileView(block, state, data).title}`,
      mode: 'business',
      buy: null,
      info: infoLines(block, state, data),
      sell: sellOption(state, block, data),
      staff: staffOption(state, block, data),
      convert: convertRows(state, block, data),
    };
  }
  return { ...base, title: `${block.id} · ${tileView(block, state, data).title}`, mode: 'info', buy: null, info: infoLines(block, state, data) };
}
