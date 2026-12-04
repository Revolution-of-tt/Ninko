// Town demand: one roll per month, shared by every business and both families.

import type { Business, GameData } from '../data';
import type { Rng } from './random';

export type Demand = 'slow' | 'normal' | 'busy';
/** 'expected' is a test mode: the average of slow/normal/busy weighted by their chances. */
export type DemandLevel = Demand | 'expected';

export function rollDemand(rng: Rng, data: GameData): Demand {
  const { slow, normal } = data.demand.chances;
  const r = rng.next();
  if (r < slow) return 'slow';
  if (r < slow + normal) return 'normal';
  return 'busy';
}

/** How much a business's income is multiplied by this month's demand. */
export function demandMultiplier(business: Business, demand: DemandLevel, data: GameData): number {
  switch (demand) {
    case 'slow':
      return business.slowMultiplier;
    case 'normal':
      return 1;
    case 'busy':
      return business.busyMultiplier;
    case 'expected': {
      const c = data.demand.chances;
      return c.slow * business.slowMultiplier + c.normal * 1 + c.busy * business.busyMultiplier;
    }
  }
}
