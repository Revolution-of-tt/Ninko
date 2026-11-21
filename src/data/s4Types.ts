// Types for the v14 additions to game-data.json (GDD v3.1): early lock and rival v2 tiers.
// rivalTiers is typed and validated only; the game uses it from S4b.

/** Month from which a business type can be STARTED (built or chosen as a convert target). Types not listed: month 1. */
export interface UnlockSettings {
  ent?: number;
  gam?: number;
  bar?: number;
  rest?: number;
  stall?: number;
  rule: string;
}

/** Rival rank kept between games (GDD v3.1 §10.1). */
export interface RivalRankSettings {
  startTier: number;
  afterWin: number;
  afterLoss: number;
  rule: string;
}

/** Habits that differ from the base rival. Keys and meanings: docs/Rival_v2_spec.md. */
export type RivalTierHabits = Record<string, number | string | boolean | Record<string, unknown> | null>;

export interface RivalTier {
  tier: number;
  name: string;
  /** Economy habits that replace the base rival's (empty = today's rival). */
  eco: RivalTierHabits;
  /** Fight habits; null = fights.rival as it is. */
  fight: RivalTierHabits | null;
  /** What the first mover starts with against this tier. */
  firstMoverStartCash: number;
}

export interface RivalTierSettings {
  note: string;
  rank: RivalRankSettings;
  tiers: RivalTier[];
}
