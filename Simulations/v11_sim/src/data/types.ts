// TypeScript description of data/game-data.json.
// Every game number lives in that file; these types only describe its shape.

export const ZONE_CODES = ['R', 'SHO', 'LOT', 'HQ', 'STN', 'SHR', 'KOB', 'FAC', 'OFF', 'PORT'] as const;
export type ZoneCode = (typeof ZONE_CODES)[number];

export const BUSINESS_IDS = ['stall', 'rest', 'bar', 'ent', 'gam'] as const;
export type BusinessId = (typeof BUSINESS_IDS)[number];

export const FEE_LEVEL_IDS = ['L', 'M', 'H'] as const;
export type FeeLevelId = (typeof FEE_LEVEL_IDS)[number];

export interface GameSettings {
  months: number;
  currency: string;
}

export interface StartSettings {
  cash: number;
  gangMembers: number;
  trust: number;
  suspicion: number;
  villageBlocks: number;
  hqValue: number;
  hqGuards: number;
  /** Protection fee level both families start with. */
  feeLevel: FeeLevelId;
}

export interface GangMemberSettings {
  recruitCost: number;
  salaryPerMonth: number;
}

export interface DemandSettings {
  rolledPer: string;
  chances: { slow: number; normal: number; busy: number };
  shownAtStartOfMonth: boolean;
}

export interface BonusSpaceSettings {
  incomeMultiplier: number;
  priceMultiplier: number;
  rule: string;
}

export interface WatchedSpaceSettings {
  suspicionMultiplier: number;
  priceMultiplier: number;
  rule: string;
}

export interface SuspicionSettings {
  cooldownPerMonth: number;
  raidAt: number;
  afterRaid: number;
  /** Screens warn when Suspicion reaches this (raid comes at raidAt). */
  warnAt: number;
  raidEffect: string;
}

export interface BribeSettings {
  firstCost: number;
  costIncreasePerBribe: number;
  suspicionRemoved: number;
  maxPerMonth: number;
}

export interface TrustSettings {
  incomeEffectAtExtremes: number;
  formula: string;
  loseAt: number;
  max: number;
}

export interface LandSettings {
  valueGrowthPerMonth: number;
  businessValueShareOfBuildCost: number;
  /** Land boom: each block bought multiplies remaining free block prices by (1 + this). */
  priceRisePerBlockSold: number;
  priceRiseRule: string;
}

export interface TurnOrderSettings {
  /** true: a coin flip at game start decides who moves first every month. */
  coinFlip: boolean;
  /** The first mover starts with this cash; the other family starts with start.cash. */
  firstMoverStartCash: number;
  rule: string;
}

export interface ShopSettings {
  rentPerMonth: number;
  unsafeAboveSuspicion: number;
  unsafeRentMultiplier: number;
}

export interface Zone {
  code: ZoneCode;
  name: string;
  canTake: boolean;
  canBuild: boolean;
  /** null for landmarks and scenery that can't be taken. */
  price: number | null;
  guards: number | null;
  countPerTown: number;
  role: string;
}

export interface TownSettings {
  width: number;
  height: number;
  random: boolean;
  /** Generated towns must have at least this many bonus spaces. */
  minBonusSpaces: number;
  /** HQs must be at least this many blocks apart (diagonal steps count as 1). */
  minHqDistance: number;
  zones: Zone[];
  startOwnership: string;
  suggestedGuarantees: string[];
}

export interface Business {
  id: BusinessId;
  name: string;
  riskTier: string;
  buildCost: number;
  buildMonths: number;
  gangMembers: number;
  incomePerMonth: number;
  suspicionPerMonth: number;
  trustOnBuild: number;
  trustPerMonth: number;
  slowMultiplier: number;
  busyMultiplier: number;
}

export interface FeeLevel {
  id: FeeLevelId;
  name: string;
  feePerBlock: number;
  trustPerBlockPerMonth: number;
}

export interface ProtectionFeeSettings {
  appliesTo: string;
  levels: FeeLevel[];
}

export interface RivalRule {
  priority: number;
  if: string;
  then: string;
  threshold: number | null;
  unit: string | null;
}

export interface RivalSettings {
  note: string;
  maxActionsPerMonth: number;
  rules: RivalRule[];
  /** Stage 2 only — not used in Stage 1. */
  stage2FightRules: unknown[];
}

export interface TestAnchors {
  note: string;
  honestFinalNetWorth: number;
  greedyFinalNetWorth: number;
  plans: string;
}

export interface GameData {
  _about: string;
  version: string;
  game: GameSettings;
  start: StartSettings;
  gangMembers: GangMemberSettings;
  demand: DemandSettings;
  bonusSpace: BonusSpaceSettings;
  watchedSpace: WatchedSpaceSettings;
  suspicion: SuspicionSettings;
  bribe: BribeSettings;
  trust: TrustSettings;
  land: LandSettings;
  turnOrder: TurnOrderSettings;
  shops: ShopSettings;
  town: TownSettings;
  businesses: Business[];
  protectionFees: ProtectionFeeSettings;
  rival: RivalSettings;
  /** Stage 2 only — not used in Stage 1. */
  fights_stage2: Record<string, unknown>;
  testAnchors: TestAnchors;
}
