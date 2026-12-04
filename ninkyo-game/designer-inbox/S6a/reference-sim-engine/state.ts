// The game state: one plain object. Engine functions take a state and return a new one.

import type { FeeLevelId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { rollDemand, type DemandLevel } from './demand';
import { generateTown } from './generateTown';
import { createRng } from './random';
import type { MonthReport } from './resolveMonth';
import type { Owner, Town } from './town';

export type LossReason = 'bankrupt' | 'trust' | 'hqLost';

/** What a family did during this month's planning (cleared when the month ends). */
export interface ThisMonth {
  /** Land price paid for blocks bought this month (added to land value at month end). */
  landBought: number;
  /** Sum of trustOnBuild of businesses started this month. */
  trustOnBuild: number;
  /** Bribes paid this month (Suspicion drops at month end). */
  bribes: number;
  /** Total cash spent this month on blocks, businesses, recruits and bribes. */
  spent: number;
  boughtBlocks: string[];
  builtBlocks: string[];
  recruited: number;
  /** v10: this month's income already paid for businesses since sold/converted (kept). */
  keptIncome: number;
  soldBlocks?: string[];
  converts?: number;
  /** v11 fights: free gang members kept back (fight order / war chest); planning moves hire around them. */
  fightReserved?: number;
  /** Every move this month, in order ("Bought this month"). */
  log: LogEntry[];
}

/** This month's payday so far (kept up to date during planning). */
export interface Payday {
  income: number;
  salaries: number;
}

export interface FamilyState {
  cash: number;
  /** null until this month's payday has happened. */
  payday: Payday | null;
  trust: number;
  suspicion: number;
  /** Total gang members (working + free). */
  gangMembers: number;
  feeLevel: FeeLevelId;
  /** Bribes paid in earlier months (the next one costs more). */
  bribesSoFar: number;
  landValue: number;
  businessValue: number;
  thisMonth: ThisMonth;
  lost: LossReason | null;
}

export interface GameState {
  seed: number;
  /** 1…months. After the last month is resolved, month = months + 1 and over = true. */
  month: number;
  over: boolean;
  town: Town;
  /** 'random' rolls demand each month; 'expected' (tests) always uses the average. */
  demandMode: 'random' | 'expected';
  /** This month's demand, shown before planning. */
  demand: DemandLevel;
  /** Position of the random generator, so the next roll continues the same sequence. */
  rngState: number;
  families: Record<Owner, FamilyState>;
  /** Who moves first every month (coin flip at game start, GDD v1.9). */
  firstMover: Owner;
  /** Blocks bought so far by either family (starting blocks don't count). Drives the land boom. */
  blocksSold: number;
  /** v10: land price index (×(1+rise) per buy, ×(1−drop) per sale). */
  landIndex: number;
  /**
   * Solo economy (scripted-plan tests): no rival turns, no coin flip, no land boom,
   * both families start with start.cash. Matches how the numbers sheet calculates.
   */
  soloEconomy: boolean;
  /** What happened last month, per family (null before the first month ends). */
  lastReports: Record<Owner, MonthReport> | null;
  /** Every month's report so far, per family (for the End screen). */
  history: Record<Owner, MonthReport[]>;
  /** v11 fights (simulation copy): this month's secret fight orders. */
  fightOrders?: Partial<Record<Owner, import('./fights').FightOrder>>;
  /** v11 fights: every fight so far. */
  fightLog?: import('./fights').FightRecord[];
  /** v11 fights: each family's free gang members at the end of every month. */
  freeHistory?: Record<Owner, number[]>;
}

export function emptyThisMonth(): ThisMonth {
  return { landBought: 0, trustOnBuild: 0, bribes: 0, spent: 0, boughtBlocks: [], builtBlocks: [], recruited: 0, keptIncome: 0, log: [] };
}

function startFamily(town: Town, owner: Owner, cash: number, data: GameData): FamilyState {
  const s = data.start;
  // Starting land = HQ value + the price of the starting Village blocks.
  const villagePrice = data.town.zones.find((z) => z.code === 'R')?.price ?? 0;
  const villages = town.blocks.filter((b) => b.owner === owner && b.zone === 'R').length;
  return {
    cash,
    payday: null,
    trust: s.trust,
    suspicion: s.suspicion,
    gangMembers: s.gangMembers,
    feeLevel: s.feeLevel,
    bribesSoFar: 0,
    landValue: s.hqValue + villages * villagePrice,
    businessValue: 0,
    thisMonth: emptyThisMonth(),
    lost: null,
  };
}

export interface NewGameOptions {
  seed: number;
  data: GameData;
  /** Use this town instead of generating one (tests). It must already have owners. */
  town?: Town;
  demandMode?: 'random' | 'expected';
  /** Solo economy mode for the scripted-plan tests (see GameState.soloEconomy). */
  soloEconomy?: boolean;
}

/**
 * A new game's state, before the first payday. The game itself uses newGame() (turnFlow.ts),
 * which also pays month 1's payday and plays a rival moving first.
 */
export function createGame({ seed, data, town, demandMode = 'random', soloEconomy = false }: NewGameOptions): GameState {
  const rng = createRng(seed);
  const gameTown = town ?? generateTown(rng, data);
  // Coin flip after the town is built, so each seed keeps the same town.
  const flip = !soloEconomy && data.turnOrder.coinFlip;
  const firstMover: Owner = flip && rng.next() >= 0.5 ? 'rival' : 'player';
  const cashFor = (owner: Owner) => (flip && owner === firstMover ? data.turnOrder.firstMoverStartCash : data.start.cash);
  const demand: DemandLevel = demandMode === 'expected' ? 'expected' : rollDemand(rng, data);
  return {
    seed,
    month: 1,
    over: false,
    town: gameTown,
    demandMode,
    demand,
    rngState: rng.getState(),
    families: {
      player: startFamily(gameTown, 'player', cashFor('player'), data),
      rival: startFamily(gameTown, 'rival', cashFor('rival'), data),
    },
    firstMover,
    blocksSold: 0,
    landIndex: 1,
    soloEconomy,
    lastReports: null,
    history: { player: [], rival: [] },
  };
}

export function netWorth(family: FamilyState): number {
  return family.cash + family.landValue + family.businessValue + ((family as unknown as { contractsLeft?: number }).contractsLeft ?? 0);
}
