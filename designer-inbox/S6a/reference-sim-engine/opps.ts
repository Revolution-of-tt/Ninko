// v15 Step 5 (sim only): late-game opportunities. Data switch `opportunities` (off by default): a list of shared offers,
// announced ahead, each open for ONE month. Both families may take each offer once (no contest), paying `cost` cash now.
// It then pays `perMonth` at every payday from the next month to `to` (default: the last month). Net Worth counts the
// payments still to come, so the profit shows at once (cash − cost + payments left).
import type { GameData } from '../data';
import { sellAction } from './actions';
import { businessData } from './blockRules';
import { earningsEstimate } from './income';
import { marketValue, salePrice } from './orders';
import { paydayDue } from './payday';
import type { FamilyState, GameState } from './state';
import type { Owner } from './town';

export interface Opportunity { id: string; month: number; cost: number; perMonth: number; to?: number; announce?: number;
  /** The developer buys Empty spaces this month at market value × this (no market drop; the block becomes a building site). */
  devBuys?: number; }
export interface Contract { id: string; perMonth: number; from: number; to: number; }

export function opportunities(data: GameData): Opportunity[] {
  return ((data as unknown as { opportunities?: Opportunity[] }).opportunities) ?? [];
}
export const contractsOf = (f: FamilyState): Contract[] => ((f as unknown as { contracts?: Contract[] }).contracts ?? []);
/** Payments this month from contracts bought earlier. */
export function contractPay(f: FamilyState, month: number): number {
  return contractsOf(f).reduce((a, c) => a + (month >= c.from && month <= c.to ? c.perMonth : 0), 0);
}
/** Payments still to come after `month`'s payday. */
export function contractsLeft(f: FamilyState, month: number): number {
  return contractsOf(f).reduce((a, c) => a + c.perMonth * Math.max(0, c.to - Math.max(month, c.from - 1)), 0);
}
const lastMonth = (o: Opportunity, data: GameData) => o.to ?? (o as unknown as { lastMonth?: number }).lastMonth ?? data.game.months;
export const oppGain = (o: Opportunity, data: GameData) => o.perMonth * (lastMonth(o, data) - o.month) - o.cost;

export type OppResult = { ok: true; state: GameState } | { ok: false; error: string };
export function takeOpportunity(s: GameState, who: Owner, id: string, data: GameData): OppResult {
  const o = opportunities(data).find((x) => x.id === id);
  if (!o) return { ok: false, error: 'No such offer' };
  if (s.month !== o.month) return { ok: false, error: 'Not this month' };
  const f = s.families[who];
  if (contractsOf(f).some((c) => c.id === id)) return { ok: false, error: 'Already taken' };
  if (f.cash + 1e-6 < o.cost) return { ok: false, error: 'Not enough cash' };
  const c: Contract = { id, perMonth: o.perMonth, from: o.month + 1, to: lastMonth(o, data) };
  const nf = { ...f, cash: f.cash - o.cost, thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent + o.cost },
    contracts: [...contractsOf(f), c], contractsLeft: contractsLeft({ ...f, contracts: [...contractsOf(f), c] } as FamilyState, s.month) } as FamilyState;
  return { ok: true, state: { ...s, families: { ...s.families, [who]: nf } } };
}

/** v15: the developer buys an Empty space (with its business) at market value × k. No market drop: the block leaves the game. */
export function devSell(s: GameState, who: Owner, blockId: string, k: number, data: GameData): OppResult {
  const b = s.town.blocks.find((x) => x.id === blockId);
  if (!b || b.owner !== who || b.zone !== 'LOT') return { ok: false, error: 'Not your Empty space' };
  if (b.boughtMonth === s.month || (b.business && b.business.startedMonth >= s.month)) return { ok: false, error: 'Not this month' };
  const price = marketValue(s, blockId, data) * k;
  const biz = b.business ? businessData(b, data)! : null;
  const f = s.families[who];
  const town = { ...s.town, blocks: s.town.blocks.map((x) => (x.id === blockId ? { ...x, owner: null, business: null, bookValue: undefined, boughtMonth: undefined, zone: 'DEV' as any } : x)) };
  const nf = { ...f, cash: f.cash + price, landValue: f.landValue - (b.bookValue ?? 0),
    businessValue: biz ? f.businessValue - biz.buildCost * data.land.businessValueShareOfBuildCost : f.businessValue,
    thisMonth: { ...f.thisMonth, log: [...f.thisMonth.log, { kind: 'sell', blockId, price } as any] } };
  let out: GameState = { ...s, town, families: { ...s.families, [who]: nf } };
  // keep this month's income already paid for it
  if (f.payday) { const d = paydayDue(s, who, data).income - paydayDue(out, who, data).income;
    if (d > 0) { const g = out.families[who]; out = { ...out, families: { ...out.families, [who]: { ...g, thisMonth: { ...g.thisMonth, keptIncome: g.thisMonth.keptIncome + d } } } }; } }
  return { ok: true, state: out };
}

/** An offer coming within `ahead` months that the family hasn't taken (for saving up). */
export function upcomingOffer(s: GameState, who: Owner, ahead: number, data: GameData): Opportunity | null {
  const f = s.families[who];
  return opportunities(data).find((o) => o.month > s.month && o.month - s.month <= ahead && !contractsOf(f).some((c) => c.id === o.id) && oppGain(o, data) > 0) ?? null;
}

export interface OppProfile { take?: boolean; sell?: boolean; save?: number; minGain?: number; keepCash?: number; }

/** Bot: take this month's offers if they pay; sell the cheapest-to-lose Empty spaces to raise the cash when worth it. */
export function oppTurn(s0: GameState, who: Owner, p: OppProfile | undefined, data: GameData): GameState {
  if (!p?.take) return s0;
  let s = s0;
  for (const o of opportunities(data)) {
    if (o.month !== s.month || contractsOf(s.families[who]).some((c) => c.id === o.id)) continue;
    const gain = oppGain(o, data);
    if (gain <= (p.minGain ?? 0)) continue;
    const need = o.cost + (p.keepCash ?? 0);
    if (s.families[who].cash < need && p.sell) {
      const left = data.game.months - s.month;
      const sal = data.gangMembers.salaryPerMonth;
      // What selling each own Empty space costs in the Net Worth gap by the end: business value (70%) + its net income left.
      const cands = s.town.blocks.filter((b) => b.owner === who && b.zone === 'LOT' && !(b.business && b.business.startedMonth >= s.month) && b.boughtMonth !== s.month)
        .map((b) => {
          const biz = b.business ? businessData(b, data)! : null;
          const inc = biz ? earningsEstimate(s, who, b, data, biz.id) - biz.gangMembers * sal : 0;
          const lose = biz ? biz.buildCost * data.land.businessValueShareOfBuildCost + left * Math.max(0, inc) : 0;
          return { id: b.id, lose: lose + (o.devBuys ? (b.bookValue ?? 0) - marketValue(s, b.id, data) * o.devBuys + marketValue(s, b.id, data) - (b.bookValue ?? 0) : 0), cash: o.devBuys ? marketValue(s, b.id, data) * o.devBuys : salePrice(s, b.id, data) };
        })
        .sort((a, b) => a.lose / a.cash - b.lose / b.cash);
      let raised = s.families[who].cash; let lost = 0; const pick: string[] = [];
      for (const c of cands) { if (raised >= need) break; pick.push(c.id); raised += c.cash; lost += c.lose; }
      if (raised < need || lost >= gain) continue;
      for (const id of pick) { const r = o.devBuys ? devSell(s, who, id, o.devBuys, data) : sellAction(s, who, id, data); if (r.ok) s = r.state; }
    }
    if (s.families[who].cash >= need) { const r = takeOpportunity(s, who, o.id, data); if (r.ok) s = r.state; }
  }
  return s;
}
