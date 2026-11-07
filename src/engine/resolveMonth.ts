// End of month: steps 2–8 of the month order (docs/build-plan.md M3), for both families.
// Step 1 (paying for this month's moves) already happened when each move was made.

import type { GameData } from '../data';
import type { LogEntry } from './actionLog';
import { businessData, businessSuspicion, openBusinessBlocks } from './blockRules';
import { clamp } from './clamp';
import { rollDemand } from './demand';
import { monthIncome, type IncomeBreakdown } from './income';
import { createRng } from './random';
import { applyRaid, type RaidResult } from './raid';
import { emptyThisMonth, netWorth, type FamilyState, type GameState, type LossReason } from './state';
import type { Owner, Town } from './town';

export interface MonthReport {
  month: number;
  /** The family's moves that month (the Street Report shows the rival's). */
  log: LogEntry[];
  spent: number;
  income: IncomeBreakdown;
  salaries: number;
  suspicionGain: number;
  raid: RaidResult | null;
  trustChange: number;
  netWorth: number;
}

function checkLoss(f: FamilyState, town: Town, owner: Owner, data: GameData): LossReason | null {
  if (f.cash < 0) return 'bankrupt';
  if (f.trust <= data.trust.loseAt) return 'trust';
  if (!town.blocks.some((b) => b.owner === owner && b.zone === 'HQ')) return 'hqLost';
  return null;
}

function resolveFamily(state: GameState, owner: Owner, data: GameData) {
  const f = state.families[owner];
  const month = state.month;

  // 2–4. Income (uses last month's Trust and Suspicion), salaries, cash.
  const income = monthIncome(state, owner, data);
  const salaries = f.gangMembers * data.gangMembers.salaryPerMonth;
  const cash = f.cash + income.total - salaries;

  // 5. Suspicion, then a raid at 100.
  const suspicionGain = openBusinessBlocks(state.town, owner, month, data)
    .reduce((sum, b) => sum + businessSuspicion(b, data), 0);
  let suspicion = clamp(
    f.suspicion + suspicionGain - data.suspicion.cooldownPerMonth - f.thisMonth.bribes * data.bribe.suspicionRemoved,
    0,
    data.suspicion.raidAt,
  );
  let town = state.town;
  let businessValue = f.businessValue;
  let raid: RaidResult | null = null;
  if (suspicion >= data.suspicion.raidAt) {
    ({ town, raid } = applyRaid(town, owner, month, data));
    if (raid) businessValue -= raid.valueLost;
    suspicion = data.suspicion.afterRaid;
  }

  // 6. Trust (a raided business no longer counts).
  const villages = town.blocks.filter((b) => b.owner === owner && b.zone === 'R').length;
  const feeTrust = data.protectionFees.levels.find((l) => l.id === f.feeLevel)?.trustPerBlockPerMonth ?? 0;
  const businessTrust = openBusinessBlocks(town, owner, month, data)
    .reduce((sum, b) => sum + businessData(b, data)!.trustPerMonth, 0);
  const trustChange = f.thisMonth.trustOnBuild + businessTrust + villages * feeTrust;
  const trust = clamp(f.trust + trustChange, 0, data.trust.max);

  // 7. Land value grows, plus land bought this month. (Business value was added at build time.)
  const landValue = f.landValue * (1 + data.land.valueGrowthPerMonth) + f.thisMonth.landBought;

  const family: FamilyState = {
    ...f,
    cash,
    suspicion,
    trust,
    landValue,
    businessValue,
    bribesSoFar: f.bribesSoFar + f.thisMonth.bribes,
    thisMonth: emptyThisMonth(),
  };
  // 8. Net Worth and losses.
  family.lost = checkLoss(family, town, owner, data);

  const report: MonthReport = {
    month,
    log: f.thisMonth.log,
    spent: f.thisMonth.spent,
    income,
    salaries,
    suspicionGain,
    raid,
    trustChange,
    netWorth: netWorth(family),
  };
  return { town, family, report };
}

export function resolveMonth(state: GameState, data: GameData): GameState {
  if (state.over) return state;

  const player = resolveFamily(state, 'player', data);
  const rival = resolveFamily({ ...state, town: player.town }, 'rival', data);

  const nextMonth = state.month + 1;
  const anyoneLost = player.family.lost !== null || rival.family.lost !== null;
  const over = anyoneLost || nextMonth > data.game.months;

  // Roll next month's demand (one roll for the whole town).
  const rng = createRng(state.rngState);
  const demand = over || state.demandMode === 'expected' ? state.demand : rollDemand(rng, data);

  return {
    ...state,
    month: nextMonth,
    over,
    town: rival.town,
    demand,
    rngState: rng.getState(),
    families: { player: player.family, rival: rival.family },
    lastReports: { player: player.report, rival: rival.report },
  };
}
