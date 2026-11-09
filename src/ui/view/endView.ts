// What the End screen shows (screens.md §6).

import type { GameData } from '../../data';
import { formatYen, gameResult, netWorth, workingGangMembers, type GameState, type Owner } from '../../engine';
import { demandName } from './words';

export interface EndView {
  label: string;
  headline: string;
  subline: string;
  outcome: 'win' | 'lose' | 'draw';
  bars: { month: number; you: number; rival: number }[];
  barMax: number;
  table: { label: string; you: string; rival: string }[];
  months: string[][];
  monthsHeader: string[];
}

const LOSS_TEXT = {
  player: {
    bankrupt: ['Bankrupt', 'Your cash fell below ¥0 at the end of a month.'],
    trust: ['The town turned on you', 'The townspeople’s Trust fell to 0.'],
    hqLost: ['HQ lost', 'Your family lost its headquarters.'],
  },
  rival: {
    bankrupt: ['You win', 'The rival family went bankrupt.'],
    trust: ['You win', 'The town turned on the rival family.'],
    hqLost: ['You win', 'The rival family lost its headquarters.'],
  },
} as const;

function headline(state: GameState, data: GameData): [string, string, EndView['outcome']] {
  const r = gameResult(state, data);
  if (!r) return ['', '', 'draw'];
  if (r.lostBy) {
    const [h, sub] = LOSS_TEXT[r.lostBy][r.reason as 'bankrupt' | 'trust' | 'hqLost'];
    return [h, sub, r.outcome];
  }
  if (r.outcome === 'win') return ['You win', 'Your family is the richest in town.', 'win'];
  if (r.outcome === 'lose') return ['Rival wins', 'The rival family ended the game richer.', 'lose'];
  return ['Draw', 'Both families ended with the same Net Worth.', 'draw'];
}

function familyFacts(state: GameState, who: Owner, data: GameData) {
  const f = state.families[who];
  return {
    netWorth: formatYen(netWorth(state, who, data)),
    trust: String(Math.round(f.trust)),
    suspicion: String(Math.round(f.suspicion)),
    businesses: String(state.town.blocks.filter((b) => b.owner === who && b.business).length),
    gang: `${workingGangMembers(state.town, who, data)}/${f.gangMembers}`,
    raids: String(state.history[who].filter((r) => r.raid).length),
  };
}

export function endView(state: GameState, data: GameData): EndView {
  const [h, sub, outcome] = headline(state, data);
  const r = gameResult(state, data);
  const month = r?.month ?? data.game.months;
  const you = familyFacts(state, 'player', data);
  const rival = familyFacts(state, 'rival', data);
  const bars = state.history.player.map((rep, i) => ({
    month: rep.month,
    you: rep.netWorth,
    rival: state.history.rival[i]?.netWorth ?? 0,
  }));
  return {
    label: r?.early ? `GAME OVER · MONTH ${month}` : `GAME END · MONTH ${month}`,
    headline: h,
    subline: sub,
    outcome,
    bars,
    barMax: Math.max(1, ...bars.flatMap((b) => [b.you, b.rival])),
    table: [
      { label: 'Net Worth', you: you.netWorth, rival: rival.netWorth },
      { label: 'Trust', you: you.trust, rival: rival.trust },
      { label: 'Suspicion', you: you.suspicion, rival: rival.suspicion },
      { label: 'Businesses', you: you.businesses, rival: rival.businesses },
      { label: 'Gang members (working/total)', you: you.gang, rival: rival.gang },
      { label: 'Police raids', you: you.raids, rival: rival.raids },
    ],
    monthsHeader: ['Month', 'Demand', 'Income', 'Salaries', 'Cash', 'Net Worth', 'Trust', 'Suspicion'],
    months: state.history.player.map((rep) => [
      String(rep.month),
      demandName(rep.demand),
      formatYen(rep.income.total),
      formatYen(-rep.salaries),
      formatYen(rep.cashAfter),
      formatYen(rep.netWorth),
      String(Math.round(rep.trustAfter)),
      String(Math.round(rep.suspicionAfter)),
    ]),
  };
}
