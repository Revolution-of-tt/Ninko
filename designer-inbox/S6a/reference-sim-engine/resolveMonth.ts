import { contractsLeft } from './opps';
// End of month: steps 2–8 of the month order (docs/build-plan.md M3), for both families.
// Step 1 (paying for this month's moves) already happened when each move was made,
// and the month's income and salaries already moved at payday (payday.ts).

import type { BusinessId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { businessData, businessSuspicion, isActiveTownBlock, openBusinessBlocks } from './blockRules';
import { clamp } from './clamp';
import { rollDemand, type DemandLevel } from './demand';
import { monthIncome, type IncomeBreakdown } from './income';
import { createRng } from './random';
import { applyRaid, type RaidResult } from './raid';
import { rules } from './v10';
import { emptyThisMonth, netWorth, type FamilyState, type GameState, type LossReason } from './state';
import type { Block, Owner, Town } from './town';

export interface SuspicionParts {
  /** Suspicion per business type from open businesses (watched ×1.5 included). */
  businesses: { type: BusinessId; amount: number }[];
  cooling: number;
  bribes: number;
}

export interface MonthReport {
  month: number;
  demand: DemandLevel;
  /** The family's moves that month (the Street Report shows the rival's). */
  log: LogEntry[];
  spent: number;
  income: IncomeBreakdown;
  gangMembers: number;
  salaries: number;
  suspicionGain: number;
  suspicionParts: SuspicionParts;
  suspicionBefore: number;
  suspicionAfter: number;
  raid: RaidResult | null;
  trustChange: number;
  trustBefore: number;
  trustAfter: number;
  landBefore: number;
  landAfter: number;
  landBought: number;
  cashAfter: number;
  netWorth: number;
}

function suspicionParts(open: Block[], bribes: number, data: GameData): SuspicionParts {
  const byType = new Map<BusinessId, number>();
  for (const b of open) {
    const type = b.business!.type;
    byType.set(type, (byType.get(type) ?? 0) + businessSuspicion(b, data));
  }
  return {
    businesses: [...byType].map(([type, amount]) => ({ type, amount })),
    cooling: -data.suspicion.cooldownPerMonth,
    bribes: -bribes * data.bribe.suspicionRemoved,
  };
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
  // Payday already moved this money; only a difference (none in a normal game) is settled here.
  const income = monthIncome(state, owner, data);
  const salaries = f.gangMembers * data.gangMembers.salaryPerMonth;
  const paid = f.payday ?? { income: 0, salaries: 0 };
  const cash = f.cash + (income.total + f.thisMonth.keptIncome - paid.income) - (salaries - paid.salaries);

  // 5. Suspicion, then a raid at 100.
  const openBefore = openBusinessBlocks(state.town, owner, month, data);
  const villagesOwned = state.town.blocks.filter((b) => b.owner === owner && b.zone === 'R' && isActiveTownBlock(b, month)).length;
  const suspicionGain = openBefore.reduce((sum, b) => sum + businessSuspicion(b, data), 0) + villagesOwned * rules(data).villageSuspicion;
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
  const villages = town.blocks.filter((b) => b.owner === owner && b.zone === 'R' && isActiveTownBlock(b, month)).length;
  const feeTrust = data.protectionFees.levels.find((l) => l.id === f.feeLevel)?.trustPerBlockPerMonth ?? 0;
  const businessTrust = openBusinessBlocks(town, owner, month, data)
    .reduce((sum, b) => sum + businessData(b, data)!.trustPerMonth, 0);
  const trustChange = f.thisMonth.trustOnBuild + businessTrust + villages * feeTrust;
  const trust = clamp(f.trust + trustChange, 0, data.trust.max);

  // 7. Land value grows, plus land bought this month. (Business value was added at build time.)
  const landValue = f.landValue * (1 + data.land.valueGrowthPerMonth) + f.thisMonth.landBought;
  // v10: per-block book values grow the same way (blocks bought this month start next month).
  town = {
    ...town,
    blocks: town.blocks.map((b) =>
      b.owner === owner && b.bookValue !== undefined && (b.boughtMonth ?? 0) < month
        ? { ...b, bookValue: b.bookValue * (1 + data.land.valueGrowthPerMonth) }
        : b,
    ),
  };

  const family: FamilyState = {
    ...f,
    cash,
    payday: null,
    suspicion,
    trust,
    landValue,
    businessValue,
    bribesSoFar: f.bribesSoFar + f.thisMonth.bribes,
    thisMonth: emptyThisMonth(),
  };
  if ((f as any).contracts) (family as any).contractsLeft = contractsLeft(f, month);
  // 8. Net Worth and losses.
  family.lost = checkLoss(family, town, owner, data);

  const report: MonthReport = {
    month,
    demand: state.demand,
    log: f.thisMonth.log,
    spent: f.thisMonth.spent,
    income,
    gangMembers: f.gangMembers,
    salaries,
    suspicionGain,
    suspicionParts: suspicionParts(openBefore, f.thisMonth.bribes, data),
    suspicionBefore: f.suspicion,
    suspicionAfter: suspicion,
    raid,
    trustChange,
    trustBefore: f.trust,
    trustAfter: trust,
    landBefore: f.landValue,
    landAfter: landValue,
    landBought: f.thisMonth.landBought,
    cashAfter: cash,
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
    history: {
      player: [...state.history.player, player.report],
      rival: [...state.history.rival, rival.report],
    },
  };
}
