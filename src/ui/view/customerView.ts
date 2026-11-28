// Grey blocks (Factory, Port, Offices) show who comes from them (S5a spec §3.6).
// The names come from the Street Life settings, so the map and the animation always agree.
// S5c (data v16): each one also favours one business next door (greyBonus); see greyView.ts.

import { streetLifeSettings } from '../animationSettings';

/** "Customers: Workers" (or "Customers: Salarymen" …); "Customers" if the block sends none. */
export function customerSourceText(zone: string): string {
  const kinds = streetLifeSettings.sources[zone] ?? [];
  const names = kinds.map((k) => streetLifeSettings.customers[k].label);
  return names.length ? `Customers: ${names.join(', ')}` : 'Customers';
}

export const customersTip = 'Customers walk from here to businesses. More income = more customers.';
