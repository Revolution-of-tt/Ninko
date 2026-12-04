// What the Street Report (start of month) and Month Report (end of month) show.
// screens.md §2 and §5. Plain functions, tested in view.test.ts.

import type { GameData, ZoneCode } from '../../data';
import {
  demandMultiplier,
  describeLogEntry,
  formatYen,
  landBoomFactor,
  trustMultiplier,
  type DemandLevel,
  type GameState,
  type MonthReport,
} from '../../engine';
import { readyToOpen, type ReadyToOpenView } from './ownBlockView';
import { greyReportNote } from './greyView';
import { businessName, demandName, gangMembersText, multiplierText, percentText, signed } from './words';

export interface Line {
  label: string;
  value: string;
  note?: string;
}

const ARROWS: Record<DemandLevel, string> = { slow: '▼', normal: '●', busy: '▲', expected: '●' };
/** S5a §3.2: one banner says what the month means; the multiplier cards sit behind "details". */
const DEMAND_HINT: Record<DemandLevel, string> = {
  slow: ' · risky businesses earn less',
  normal: '',
  busy: ' · risky businesses earn more',
  expected: '',
};

/** Splits a line into text and block ids ("Bought E3 (¥2,453)" → "Bought ", E3, " (¥2,453)"), for clickable ids. */
export function withBlockLinks(text: string, blockIds: string[]): { text: string; blockId: string | null }[] {
  const ids = new Set(blockIds);
  return text
    .split(/\b([A-Z][0-9]{1,2})\b/)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, blockId: ids.has(part) ? part : null }));
}

// ---------- Street Report ----------

/** The rival moves the player sees this month: its turn this month if it moved first, else last month's. */
export function rivalMovesShown(state: GameState) {
  const rivalFirst = state.firstMover === 'rival' && !state.soloEconomy;
  return rivalFirst ? state.families.rival.thisMonth.log : (state.lastReports?.rival.log ?? []);
}

/** S5a §3.5: blocks the rival changed in those moves (vermilion "NEW" dot until your planning ends). */
export function newRivalBlocks(state: GameState): Set<string> {
  return new Set(rivalMovesShown(state).flatMap((e) => ('blockId' in e ? [e.blockId] : [])));
}

export interface StreetReportView {
  monthText: string;
  demandBanner: string;
  businessCards: { name: string; multiplier: string }[];
  rivalTitle: string;
  rivalLines: string[];
  police: string;
  policeWarning: boolean;
  townspeople: string;
  landBoom: string;
  turnOrder: string;
  ready: ReadyToOpenView;
}

/** "Land boom: Empty spaces +42% · Village and Shops +12% since January" (each zone has its own rate). */
export function landBoomText(state: GameState, data: GameData): string {
  const rise = (zone: ZoneCode) => percentText(landBoomFactor(state, zone, data) - 1);
  const others = rise('R') === rise('SHO') ? `Village and Shops ${rise('R')}` : `Village ${rise('R')} · Shops ${rise('SHO')}`;
  return `Land boom: Empty spaces ${rise('LOT')} · ${others} since January`;
}

export function streetReportView(state: GameState, data: GameData): StreetReportView {
  const you = state.families.player;
  const rivalFirst = state.firstMover === 'rival' && !state.soloEconomy;
  const rivalLog = rivalMovesShown(state);
  const effect = trustMultiplier(you.trust, data) - 1;
  return {
    monthText: `Month ${state.month} of ${data.game.months}`,
    demandBanner: `${ARROWS[state.demand]} ${demandName(state.demand)}${DEMAND_HINT[state.demand]}`,
    businessCards: data.businesses.map((b) => ({
      name: businessName(b.id, data),
      multiplier: multiplierText(demandMultiplier(b, state.demand, data)),
    })),
    rivalTitle: rivalFirst ? 'Rival this month' : 'Rival last month',
    rivalLines: rivalLog.length ? rivalLog.map((e) => describeLogEntry(e, data)) : ['Nothing yet.'],
    police: `Suspicion ${Math.round(you.suspicion)}`,
    policeWarning: you.suspicion >= data.suspicion.warnAt,
    townspeople: `Trust ${Math.round(you.trust)} · ${percentText(effect)} income`,
    landBoom: landBoomText(state, data),
    turnOrder: rivalFirst ? 'Rival picks first' : 'You pick first',
    ready: readyToOpen(state, data),
  };
}

// ---------- Month Report ----------

export interface MonthReportView {
  title: string;
  monthsLeft: string;
  incomeLines: Line[];
  income: string;
  salaries: Line;
  net: string;
  trust: string;
  suspicion: string;
  suspicionWhy: string;
  land: string;
  /** "Land boom: your empty spaces +¥X", when your Empty spaces changed in value. */
  landBoom: string | null;
  /** "Sold …" and "Converted …" lines, when used. */
  moves: string[];
  raid: string | null;
}

export function monthReportView(report: MonthReport, data: GameData): MonthReportView {
  const inc = report.income;
  const lines: Line[] = [
    { label: 'Protection fees', value: formatYen(inc.fees), note: `${inc.villageBlocks} Village blocks` },
  ];
  if (inc.shopBlocks > 0) lines.push({ label: 'Shop rent', value: formatYen(inc.rent), note: `${inc.shopBlocks} Shops` });
  for (const b of inc.businesses) {
    const notes = [`${demandName(report.demand)} ${multiplierText(b.demandMultiplier)}`];
    if (b.bonus) notes.push(`bonus ${multiplierText(data.bonusSpace.incomeMultiplier)}`);
    const grey = greyReportNote(b.greyMultiplier, b.greyZone, data);
    if (grey) notes.push(grey);
    if (b.shopsMultiplier !== 1) notes.push(`${multiplierText(b.shopsMultiplier)} shops`);
    lines.push({ label: `${businessName(b.type, data)} (${b.blockId})`, value: formatYen(b.amount), note: notes.join(' · ') });
  }
  lines.push({ label: 'Trust bonus', value: formatYen(inc.total - inc.subtotal), note: `${percentText(inc.trustMultiplier - 1)}` });
  if (report.keptIncome > 0) lines.push({ label: 'Kept', value: formatYen(report.keptIncome), note: 'already paid for sold or converted businesses' });

  const parts = report.suspicionParts;
  const why = [
    `${signed(parts.cooling)} cooling`,
    ...parts.businesses.filter((p) => p.amount !== 0).map((p) => `${signed(p.amount)} ${businessName(p.type, data).toLowerCase()}`),
    ...(parts.villages ? [`${signed(parts.villages)} ${parts.villages === -1 ? 'village' : 'villages'}`] : []),
    ...(parts.bribes ? [`${signed(parts.bribes)} bribe`] : []),
    ...(report.raid ? [`police raid → ${data.suspicion.afterRaid}`] : []),
  ];
  const left = data.game.months - report.month;
  const growth = percentText(data.land.valueGrowthPerMonth);
  const income = inc.total + report.keptIncome;
  const boom = Math.round(report.emptySpaceBoom);

  return {
    title: `Month ${report.month} results`,
    monthsLeft: left === 0 ? 'Last month' : left === 1 ? '1 month left' : `${left} months left`,
    incomeLines: lines,
    income: formatYen(income),
    salaries: { label: 'Salaries', value: formatYen(-report.salaries), note: gangMembersText(report.gangMembers) },
    net: formatYen(income - report.salaries),
    trust: `Trust ${Math.round(report.trustBefore)} → ${Math.round(report.trustAfter)}`,
    suspicion: `Suspicion ${Math.round(report.suspicionBefore)} → ${Math.round(report.suspicionAfter)}`,
    suspicionWhy: why.join(' · '),
    land: `Land value ${formatYen(report.landBefore)} → ${formatYen(report.landAfter)} (${growth}${report.landBought ? `, +${formatYen(report.landBought)} bought` : ''})`,
    landBoom: boom === 0 ? null : `Land boom: your empty spaces ${boom > 0 ? '+' : '−'}${formatYen(Math.abs(boom))}`,
    moves: report.log.filter((e) => e.kind === 'sell' || e.kind === 'convert').map((e) => describeLogEntry(e, data)),
    raid: report.raid
      ? `Police raid! You lost your ${businessName(report.raid.type, data)} on ${report.raid.blockId}.`
      : null,
  };
}
