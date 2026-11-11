// Types for the Stage 2 `fights` section of game-data.json (data v13, GDD v3.0 §10–§11).
// The old placeholders (fights_stage2, rival.stage2FightRules) stay typed but are never read.

/** How the rival decides to fight (GDD §10, Numbers › Rival rows 29–32 and 48–55). Used from S2. */
export interface RivalFightSettings {
  style: 'rival';
  /** Strike back if hit last month and it can reach this win chance. */
  strikeBackChance: number;
  /** "You're weak" = this many free gang members or fewer. */
  weakAt: number;
  /** Raid when you're weak only if it can reach this win chance. */
  minChance: number;
  /** …and the target is worth at least this to the Net Worth gap (¥). */
  minSwing: number;
  /** …and the expected gain is at least this × the cost. */
  minEdge: number;
  /** War chest cap (free gang members). */
  matchMax: number;
  /** War chest minimum from fights.firstMonth. */
  baseChest: number;
  /** Match your LOWEST free count over the last 2 months. */
  matchLowest2: boolean;
  /** Never attacks if its Trust would fall below this. */
  trustFloor: number;
  /** Never attacks if its Suspicion (incl. the rising step) would go above this. */
  maxSuspicion: number;
  /** Raids Village / Shops blocks too. */
  townTargets: boolean;
  /** Dismisses free gang members above its war chest. */
  dismissAbove: boolean;
  /** Fight spending must keep this many months of salaries. */
  reserveMonths: number;
}

export interface FightRulesText {
  targets: string;
  order: string;
  defense: string;
  winChance: string;
  resolve: string;
  losses: string;
  won: string;
  costs: string;
  rival: string;
}

export interface FightSettings {
  /** false = exactly the Stage 1 game. */
  enabled: boolean;
  /** Home advantage on Defense in the win chance. */
  home: number;
  /** Exponent in the win chance. */
  sharpness: number;
  /** Defense per free gang member of the defender. */
  response: number;
  /** ¥ per fighter, paid when ordering. */
  prepCost: number;
  /** Attacker Suspicion for its first fight… */
  suspAtt: number;
  /** …plus this for each fight it started before. */
  suspAttStep: number;
  /** Defender Suspicion per fight. */
  suspDef: number;
  /** Trust the attacker loses per fight (positive number). */
  trustAtt: number;
  winLossAtt: number;
  winLossDef: number;
  loseLossAtt: number;
  loseLossDef: number;
  /** A won raid closes the target for this many paydays. */
  closeMonths: number;
  /** Loot rule: only "payday" (this month's line) is supported. */
  stealMode: 'payday';
  maxPerMonth: number;
  firstMonth: number;
  /** Village and Shops blocks can be raided. */
  townTargets: boolean;
  villageRaidTrust: number;
  shopsRaidTrust: number;
  /** Extra Trust lost when a business/Shops target shares a side with any Village block. */
  nearVillageTrust: number;
  /** Only 0 (no cooldown) is supported. */
  cooldownMonths: number;
  rival: RivalFightSettings;
  rules: FightRulesText;
}
