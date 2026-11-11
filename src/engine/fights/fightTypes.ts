// Stage 2 fights (Raid v1, GDD v3.0 §11): the shapes kept in the game state.

import type { Owner } from '../town';

/** A secret fight order placed during planning. */
export interface FightOrder {
  attacker: Owner;
  targetId: string;
  fighters: number;
  /** ¥ paid when ordering (prepCost × fighters), refunded if the fight is cancelled. */
  prepPaid: number;
  month: number;
}

export type CancelReason = 'targetGone' | 'noFighters';

/** One fight in the log (cancelled ones too). */
export interface FightRecord {
  month: number;
  attacker: Owner;
  defender: Owner;
  targetId: string;
  /** What was raided: a business id, or the zone code ('R' Village, 'SHO' Shops). */
  target: string;
  cancelled: boolean;
  cancelReason: CancelReason | null;
  /** Fighters who actually fought (the order, or fewer if some were lost earlier this month). */
  fighters: number;
  /** The target's staff/guards. */
  guards: number;
  /** The defender's free gang members when the fight resolved. */
  defenderFree: number;
  defense: number;
  chance: number;
  won: boolean;
  loot: number;
  lostAttackers: number;
  /** All defenders lost (free + staff/guards). */
  lostDefenders: number;
  /** Of those, the target's staff/guards. */
  lostStaff: number;
  /** Attacker Suspicion added at month end. */
  suspicion: number;
  /** Attacker Trust lost at month end (positive number). */
  trustCost: number;
  nearVillage: boolean;
  /** Won raid: the month the target opens again; otherwise null. */
  closedUntil: number | null;
}
