import { fightData, games, fsum, line, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const cfg = JSON.parse(process.argv[2] ?? '{}');
const patch = JSON.parse(process.argv[3] ?? '{}');
const N = Number(process.argv[4] ?? 400);
const data = fightData(cfg, patch);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const G = (k: number) => ({ ...FP.guarded, keepFree: k, reserveMonths: 0.5 } as FightProfile);
const R = (k: number) => ({ ...FP.raider, keepFree: k, minChance: 0.6, reserveMonths: 0.5, maxFighters: 20 } as FightProfile);
export const ROWS: Record<string, [FightProfile, any]> = {
  'res1 guard2':          [G(2), { reserveMonths: 1 }],
  'res1 guard2 L':        [G(2), { reserveMonths: 1, fees: 'L' }],
  'res0.5 guard2':        [G(2), { reserveMonths: 0.5 }],
  'res1 guard2 noStall':  [G(2), { reserveMonths: 1, minBuildIncome: 900 }],
  'res1 raider2':         [R(2), { reserveMonths: 1 }],
  'res1 raider4':         [R(4), { reserveMonths: 1 }],
  'res1 adaptive':        [{ ...FP.adaptive, reserveMonths: 0.5 } as FightProfile, { reserveMonths: 1 }],
  'res1 raider2 noStall': [R(2), { reserveMonths: 1, minBuildIncome: 900 }],
};
const only = process.env.ONLY?.split('|');
for (const [k, [fp, eco]] of Object.entries(ROWS)) {
  if (only && !only.includes(k)) continue;
  const gs = games(data, N, { player: fp }, eco);
  const r = fsum(gs);
  console.log(line(k, r) + ` · NW P ¥${Math.round(avg(gs.map(g => g.nw.player)) / 1000)}k R ¥${Math.round(avg(gs.map(g => g.nw.rival)) / 1000)}k`);
}
