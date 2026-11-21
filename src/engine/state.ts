// The game state: one plain object. Engine functions take a state and return a new one.

import type { FeeLevelId, GameData } from '../data';
import type { LogEntry } from './actionLog';
import { rollDemand, type DemandLevel } from './demand';
import { generateTown } from './generateTown';
import { createRng } from './random';
import type { FightOrder, FightRecord } from './fights/fightTypes';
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
  soldBlocks: string[];
  recruited: number;
  /** Income already paid this month for businesses since sold or converted (never taken back). */
  keptIncome: number;
  /** Every move this month, in order ("Bought this month"). */
  log: LogEntry[];
  /** Free gang members ordered to fight this month: other moves can't use them (Stage 2). */
  fightReserved: number;
  /** Rule-based families: free gang members held back as a war chest (Stage 2, GDD §10). Other moves can't use them. */
  chestReserved: number;
  /** Gang members lost in fights this month: their salary for this month stays paid. */
  lostInFights: number;
  /** Fight Suspicion added at month end (attacker and defender). */
  fightSuspicion: number;
  /** Fight Trust lost at month end (attacker; positive number). */
  fightTrust: number;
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
  /** Book value of the HQ and starting Village blocks. Bought blocks carry their own (Block.bought). */
  startingLand: number;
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
  /** Blocks bought minus blocks sold, by either family (starting blocks don't count). Drives the land boom. */
  netBlocksBought: number;
  /**
   * Solo economy (scripted-plan tests): no rival turns, no coin flip, no land boom,
   * both families start with start.cash. Matches how the numbers sheet calculates.
   */
  soloEconomy: boolean;
  /** What happened last month, per family (null before the first month ends). */
  lastReports: Record<Owner, MonthReport> | null;
  /** Every month's report so far, per family (for the End screen). */
  history: Record<Owner, MonthReport[]>;
  /** Balance report only: a family playing the rival rules with its own habits. */
  habits: Partial<Record<Owner, Habits>>;
  /** Rival v2 (GDD v3.1 §10.1): the tier the rival plays this game (1 = today's rival). */
  rivalTier: number;
  /** This month's secret fight orders, both families, in the order placed (Stage 2). Cleared when fights resolve. */
  fightOrders: FightOrder[];
  /** Every fight so far, cancelled ones included. */
  fightLog: FightRecord[];
  /** Each family's free gang members at the end of every month (index 0 = month 1). */
  freeHistory: Record<Owner, number[]>;
}

/** How cautious a rule-based family is (defaults come from rival.rules). */
export interface Habits {
  reserveMonths: number;
  bribeAt: number;
}

export function emptyThisMonth(): ThisMonth {
  return { landBought: 0, trustOnBuild: 0, bribes: 0, spent: 0, boughtBlocks: [], builtBlocks: [], soldBlocks: [], recruited: 0, keptIncome: 0, log: [],
    fightReserved: 0, chestReserved: 0, lostInFights: 0, fightSuspicion: 0, fightTrust: 0 };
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
    startingLand: s.hqValue + villages * villagePrice,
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
  /** Balance report only (see GameState.habits). */
  habits?: Partial<Record<Owner, Habits>>;
  /** The rival's tier (default rivalTiers.rank.startTier). Sets the first mover's start cash too. */
  tier?: number;
}

/** What the first mover starts with against this tier (rivalTiers.tiers[].firstMoverStartCash). */
export function firstMoverCash(data: GameData, tier: number): number {
  return data.rivalTiers.tiers.find((t) => t.tier === tier)?.firstMoverStartCash ?? data.turnOrder.firstMoverStartCash;
}

/**
 * A new game's state, before the first payday. The game itself uses newGame() (turnFlow.ts),
 * which also pays month 1's payday and plays a rival moving first.
 */
export function createGame({ seed, data, town, demandMode = 'random', soloEconomy = false, habits = {}, tier }: NewGameOptions): GameState {
  const rivalTier = tier ?? data.rivalTiers.rank.startTier;
  if (!data.rivalTiers.tiers.some((t) => t.tier === rivalTier)) throw new Error(`There is no rival tier ${rivalTier}`);
  const rng = createRng(seed);
  const gameTown = town ?? generateTown(rng, data);
  // Coin flip after the town is built, so each seed keeps the same town.
  const flip = !soloEconomy && data.turnOrder.coinFlip;
  const firstMover: Owner = flip && rng.next() >= 0.5 ? 'rival' : 'player';
  const cashFor = (owner: Owner) => (flip && owner === firstMover ? firstMoverCash(data, rivalTier) : data.start.cash);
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
    netBlocksBought: 0,
    soloEconomy,
    lastReports: null,
    history: { player: [], rival: [] },
    habits,
    rivalTier,
    fightOrders: [],
    fightLog: [],
    freeHistory: { player: [], rival: [] },
  };
}
