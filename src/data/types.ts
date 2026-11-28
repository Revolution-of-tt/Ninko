// TypeScript description of data/game-data.json.
// Every game number lives in that file; these types only describe its shape.

import type { FightSettings } from './fightTypes';
import type { RivalTierSettings, UnlockSettings } from './s4Types';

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
  /** Land boom rate for Empty spaces; the game reads each zone's own rate (town.zones). */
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
  /** Land boom: this zone's price rise per net block bought. null for zones that can't be bought. */
  priceRisePerBlockSold: number | null;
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
  /** First month this type can be started (v14; the engine reads `unlock`, this is the sheet's copy). */
  availableFromMonth: number;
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

/** The rival's v10 additions (staff first, no late builds, converting). */
export interface RivalV10Settings {
  /** Only builds a business that would earn for at least this many months. */
  minEarnMonthsToBuild: number;
  /** Converts only into a type earning at least this × the old income. */
  convertMinIncomeGain: number;
  /** Converts only if the new business would earn this many months (demolition counted). */
  convertMinEarnMonths: number;
  convertWhen: string;
  staffFirst: boolean;
  sellsLand: boolean;
  rule: string;
}

export interface RivalSettings {
  note: string;
  maxActionsPerMonth: number;
  rules: RivalRule[];
  v10: RivalV10Settings;
  /** Old placeholder text rows: kept so the file loads, never read. Use `fights.rival`. */
  stage2FightRules: unknown[];
}

export interface SellingSettings {
  allowed: boolean;
  /** Share of the price kept by the agent on every sale. */
  agentFee: number;
  marketDrop: 'undoOneBoom';
  rule: string;
}

export interface ConvertingSettings {
  allowed: boolean;
  /** Demolition fee as a share of the OLD business's build cost. */
  demolishFeeShareOfOldBuildCost: number;
  /** Months before the new business starts building. */
  demolishMonths: number;
  rule: string;
}

export interface StaffingSettings {
  /** true: building hires nobody; a business opens once staffed. */
  onOpening: boolean;
  rule: string;
}

export interface NetWorthSettings {
  emptySpaces: 'saleValue';
  rule: string;
}

export interface BalanceTestSettings {
  variedHabits: boolean;
  /** Each family's cash reserve varies by up to this many months per game. */
  reserveSpreadMonths: number;
  /** Each family's bribe threshold varies by up to this much per game. */
  bribeSpread: number;
  rule: string;
}

export interface TestAnchors {
  note: string;
  honestFinalNetWorth: number;
  greedyFinalNetWorth: number;
  plans: string;
}

export interface BlockEffects {
  /** Added to the month's Suspicion change per Village block owned (negative = calms). */
  villageSuspicionPerBlockPerMonth: number;
  /** Each Shops block owned adds this share to the income of all your open businesses. */
  shopsBusinessIncomeBonusPerBlock: number;
  rule: string;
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
  blockEffects: BlockEffects;
  selling: SellingSettings;
  converting: ConvertingSettings;
  staffing: StaffingSettings;
  netWorth: NetWorthSettings;
  balanceTest: BalanceTestSettings;
  town: TownSettings;
  businesses: Business[];
  protectionFees: ProtectionFeeSettings;
  rival: RivalSettings;
  /** Stage 2 fights (data v13, GDD v3.0 §11). The only fight section the code reads. */
  fights: FightSettings;
  /** Old Stage 1 placeholder: kept so the file loads, never read. Use `fights`. */
  fights_stage2: Record<string, unknown>;
  testAnchors: TestAnchors;
  /** v14 early lock (GDD v3.1 §6.4). */
  unlock: UnlockSettings;
  /** v14 rival v2 tiers (GDD v3.1 §10.1). Validated only until S4b. */
  rivalTiers: RivalTierSettings;
  /** v16 grey-block bonus (GDD v3.3 §5): zone code of a grey block → business id → income multiplier (≥ 1).
   *  Optional: missing = no grey bonus (exactly v15). */
  greyBonus?: GreyBonusSettings;
  greyBonusRule?: string;
}

export type GreyBonusSettings = Partial<Record<ZoneCode, Partial<Record<BusinessId, number>>>>;
