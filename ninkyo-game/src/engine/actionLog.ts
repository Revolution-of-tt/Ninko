// The "Bought this month" log: one entry per move, in order.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import { formatYen } from './format';

export type LogEntry =
  | { kind: 'buy'; blockId: string; cost: number }
  | { kind: 'build'; blockId: string; business: BusinessId; cost: number }
  | { kind: 'sell'; blockId: string; price: number; businessLost: BusinessId | null }
  | { kind: 'convert'; blockId: string; from: BusinessId; to: BusinessId; cost: number }
  | { kind: 'staff'; blockId: string; business: BusinessId }
  | { kind: 'recruit'; count: number; cost: number }
  | { kind: 'dismiss'; count: number }
  | { kind: 'fee'; level: FeeLevelId }
  | { kind: 'bribe'; cost: number }
  | { kind: 'guard'; blockId: string };

const businessName = (id: BusinessId, data: GameData) => data.businesses.find((b) => b.id === id)?.name ?? id;

const withArticle = (name: string) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;

/** One line of plain text, e.g. "Built a Bar on D2 (¥4,000)". */
export function describeLogEntry(entry: LogEntry, data: GameData): string {
  switch (entry.kind) {
    case 'buy':
      return `Bought ${entry.blockId} (${formatYen(entry.cost)})`;
    case 'build': {
      return `Built ${withArticle(businessName(entry.business, data))} on ${entry.blockId} (${formatYen(entry.cost)})`;
    }
    case 'sell':
      return entry.businessLost
        ? `Sold ${entry.blockId} and lost its ${businessName(entry.businessLost, data)} (${formatYen(entry.price)})`
        : `Sold ${entry.blockId} (${formatYen(entry.price)})`;
    case 'convert':
      return `Converted ${entry.blockId}: ${businessName(entry.from, data)} to ${businessName(entry.to, data)} (${formatYen(entry.cost)})`;
    case 'staff':
      return `Staffed the ${businessName(entry.business, data)} on ${entry.blockId}`;
    case 'recruit':
      return `Recruited ${entry.count} (${formatYen(entry.cost)})`;
    case 'dismiss':
      return `Dismissed ${entry.count}`;
    case 'fee': {
      const name = data.protectionFees.levels.find((l) => l.id === entry.level)?.name ?? entry.level;
      return `Set fees to ${name}`;
    }
    case 'bribe':
      return `Bribed the police (${formatYen(entry.cost)})`;
    case 'guard':
      return `Guarded ${entry.blockId} again`;
  }
}
