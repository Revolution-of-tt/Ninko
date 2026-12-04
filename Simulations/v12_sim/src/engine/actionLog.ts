// The "Bought this month" log: one entry per move, in order.

import type { BusinessId, FeeLevelId, GameData } from '../data';
import { formatYen } from './format';

export type LogEntry =
  | { kind: 'buy'; blockId: string; cost: number }
  | { kind: 'build'; blockId: string; business: BusinessId; cost: number }
  | { kind: 'recruit'; count: number; cost: number }
  | { kind: 'dismiss'; count: number }
  | { kind: 'fee'; level: FeeLevelId }
  | { kind: 'bribe'; cost: number }
  | { kind: 'sell'; blockId: string; price: number }
  | { kind: 'convert'; blockId: string; from: BusinessId; to: BusinessId; fee: number };

/** One line of plain text, e.g. "Built a Bar on D2 (¥4,000)". */
export function describeLogEntry(entry: LogEntry, data: GameData): string {
  switch (entry.kind) {
    case 'buy':
      return `Bought ${entry.blockId} (${formatYen(entry.cost)})`;
    case 'build': {
      const name = data.businesses.find((b) => b.id === entry.business)?.name ?? entry.business;
      return `Built a ${name} on ${entry.blockId} (${formatYen(entry.cost)})`;
    }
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
    case 'sell':
      return `Sold ${entry.blockId} (${formatYen(entry.price)})`;
    case 'convert':
      return `Converted ${entry.blockId}`;
  }
}
