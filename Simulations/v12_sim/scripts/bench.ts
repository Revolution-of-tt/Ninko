// v12: rival variant vs benchmark human-like styles. Usage: bench.ts '<name>' '<fights cfg>' '<data patch>'
import { fightData, games, fsum, line, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const [name, c, p] = process.argv.slice(2);
const data = fightData(JSON.parse(c ?? '{}'), JSON.parse(p ?? '{}'));
const NM = Number(process.env.NM ?? 1000), N = Number(process.env.N ?? 400);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const G = (k: number) => ({ ...FP.guarded, keepFree: k, reserveMonths: 0.5 } as FightProfile);
const R = (k: number) => ({ ...FP.raider, keepFree: k, minChance: 0.6, reserveMonths: 0.5, maxFighters: 20 } as FightProfile);
const rows: Record<string, [FightProfile, any]> = {
  'first-timer (0 free)': [FP.peaceful, {}],
  'B1 res1 guard2': [G(2), { reserveMonths: 1 }],
  'B2 res0.5 guard2': [G(2), { reserveMonths: 0.5 }],
  'B3 res1 adaptive': [{ ...FP.adaptive, reserveMonths: 0.5 } as FightProfile, { reserveMonths: 1 }],
  'B4 res1 raider2': [R(2), { reserveMonths: 1 }],
};
const out: string[] = [`=== ${name} ${c} ${p}`];
const m = fsum(games(data, NM));
out.push(line(`MIRROR (${NM})`, m) + ` · NW ¥${Math.round(m.nwR / 1000)}k`);
for (const [k, [fp, eco]] of Object.entries(rows)) {
  const gs = games(data, N, { player: fp }, eco);
  const r = fsum(gs);
  out.push(line(k, r) + ` · NW P ¥${Math.round(avg(gs.map(g => g.nw.player)) / 1000)}k R ¥${Math.round(avg(gs.map(g => g.nw.rival)) / 1000)}k`);
}
console.log(out.join('\n'));
