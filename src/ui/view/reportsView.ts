// What the Street Report (start of month) and Month Report (end of month) show.
// screens.md §2 and §5. Plain functions, tested in view.test.ts.

import type { GameData } from '../../data';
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
import { businessName, demandName, gangMembersText, multiplierText, percentText } from './words';

export interface Line {
  label: string;
  value: string;
  note?: string;
}

const ARROWS: Record<DemandLevel, string> = { slow: '▼', normal: '●', busy: '▲', expected: '●' };

function signed(n: number): string {
  const r = Math.round(n * 10) / 10;
  return `${r >= 0 ? '+' : '−'}${Math.abs(r)}`;
}

// ---------- Street Report ----------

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
}

export function streetReportView(state: GameState, data: GameData): StreetReportView {
  const you = state.families.player;
  const rivalFirst = state.firstMover === 'rival' && !state.soloEconomy;
  const rivalLog = rivalFirst ? state.families.rival.thisMonth.log : (state.lastReports?.rival.log ?? []);
  const effect = trustMultiplier(you.trust, data) - 1;
  return {
    monthText: `Month ${state.month} of ${data.game.months}`,
    demandBanner: `${ARROWS[state.demand]} ${demandName(state.demand)}`,
    businessCards: data.businesses.map((b) => ({
      name: businessName(b.id, data),
      multiplier: multiplierText(demandMultiplier(b, state.demand, data)),
    })),
    rivalTitle: rivalFirst ? 'Rival this month' : 'Rival last month',
    rivalLines: rivalLog.length ? rivalLog.map((e) => describeLogEntry(e, data)) : ['Nothing yet.'],
    police: `Suspicion ${Math.round(you.suspicion)}`,
    policeWarning: you.suspicion >= data.suspicion.warnAt,
    townspeople: `Trust ${Math.round(you.trust)} · ${percentText(effect)} income`,
    landBoom: `Land boom: prices ${percentText(landBoomFactor(state, data) - 1)} since January`,
    turnOrder: rivalFirst ? 'Rival picks first' : 'You pick first',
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
    lines.push({ label: `${businessName(b.type, data)} (${b.blockId})`, value: formatYen(b.amount), note: notes.join(' · ') });
  }
  lines.push({ label: 'Trust bonus', value: formatYen(inc.total - inc.subtotal), note: `${percentText(inc.trustMultiplier - 1)}` });

  const parts = report.suspicionParts;
  const why = [
    `${signed(parts.cooling)} cooling`,
    ...parts.businesses.filter((p) => p.amount !== 0).map((p) => `${signed(p.amount)} ${businessName(p.type, data).toLowerCase()}`),
    ...(parts.bribes ? [`${signed(parts.bribes)} bribe`] : []),
    ...(report.raid ? [`raid → ${data.suspicion.afterRaid}`] : []),
  ];
  const left = data.game.months - report.month;
  const growth = percentText(data.land.valueGrowthPerMonth);

  return {
    title: `Month ${report.month} results`,
    monthsLeft: left === 0 ? 'Last month' : left === 1 ? '1 month left' : `${left} months left`,
    incomeLines: lines,
    income: formatYen(inc.total),
    salaries: { label: 'Salaries', value: formatYen(-report.salaries), note: gangMembersText(report.gangMembers) },
    net: formatYen(inc.total - report.salaries),
    trust: `Trust ${Math.round(report.trustBefore)} → ${Math.round(report.trustAfter)}`,
    suspicion: `Suspicion ${Math.round(report.suspicionBefore)} → ${Math.round(report.suspicionAfter)}`,
    suspicionWhy: why.join(' · '),
    land: `Land value ${formatYen(report.landBefore)} → ${formatYen(report.landAfter)} (${growth}${report.landBought ? `, +${formatYen(report.landBought)} bought` : ''})`,
    raid: report.raid
      ? `Police raid! You lost your ${businessName(report.raid.type, data)} on ${report.raid.blockId}.`
      : null,
  };
}
