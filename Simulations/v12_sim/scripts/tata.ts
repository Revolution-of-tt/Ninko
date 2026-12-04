// v12 sims: "Tata-style" human player vs the rival. Usage: tata.ts '<fights cfg>' '<data patch>' [N]
import { fightData, games, fsum, line, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const cfg = JSON.parse(process.argv[2] ?? '{}');
const patch = JSON.parse(process.argv[3] ?? '{}');
const N = Number(process.argv[4] ?? 400);
const data = fightData(cfg, patch);
const raidFP = (keepFree: number, extra: Partial<FightProfile> = {}): FightProfile =>
  ({ ...FP.raider, keepFree, maxFighters: 30, minChance: 0.55, maxSuspicion: 85, reserveMonths: 0.5, ...extra } as FightProfile);
export const TATA: Record<string, { fp: FightProfile; eco: any }> = {
  'econ only (res 1, Low)':   { fp: FP.peaceful, eco: { reserveMonths: 1, fees: 'L' } },
  'tata k0':                  { fp: raidFP(0), eco: { reserveMonths: 1, fees: 'L' } },
  'tata k3':                  { fp: raidFP(3), eco: { reserveMonths: 1, fees: 'L' } },
  'tata k6':                  { fp: raidFP(6), eco: { reserveMonths: 1, fees: 'L' } },
  'tata k10':                 { fp: raidFP(10), eco: { reserveMonths: 1, fees: 'L' } },
  'tata k15':                 { fp: raidFP(15), eco: { reserveMonths: 1, fees: 'L' } },
  'spam k3':                 { fp: raidFP(3, { minEdge: 0, maxSuspicion: 200, trustFloor: 15, minChance: 0.65 }), eco: { reserveMonths: 1, fees: 'L' } },
  'spam k6':                 { fp: raidFP(6, { minEdge: 0, maxSuspicion: 200, trustFloor: 15, minChance: 0.65 }), eco: { reserveMonths: 1, fees: 'L' } },
  'spam k6 res2':            { fp: raidFP(6, { minEdge: 0, maxSuspicion: 200, trustFloor: 15, minChance: 0.65 }), eco: { reserveMonths: 2, fees: 'L' } },
  'spam k10 res2':           { fp: raidFP(10, { minEdge: 0, maxSuspicion: 200, trustFloor: 15, minChance: 0.65 }), eco: { reserveMonths: 2, fees: 'L' } },
  'econ save (no stall) res1 L': { fp: FP.peaceful, eco: { reserveMonths: 1, fees: 'L', minBuildIncome: 900 } },
  'econ save bar+ res1 L':   { fp: FP.peaceful, eco: { reserveMonths: 1, fees: 'L', minBuildIncome: 1600 } },
  'econ save bar+ bbb res1 L': { fp: FP.peaceful, eco: { reserveMonths: 1, fees: 'L', minBuildIncome: 1600, buildBeforeBuy: true } },
  'econ save bar+ res2':     { fp: FP.peaceful, eco: { minBuildIncome: 1600 } },
  'econ save bar+ res1 L k3raid': { fp: raidFP(3), eco: { reserveMonths: 1, fees: 'L', minBuildIncome: 1600 } },
  'econ save bar+ res2 k3guard': { fp: { ...FP.guarded, keepFree: 3 }, eco: { minBuildIncome: 1600 } },
  'tata k6 res2':             { fp: raidFP(6), eco: { reserveMonths: 2, fees: 'L' } },
};
const only = process.env.ONLY?.split(',');
for (const [k, v] of Object.entries(TATA)) {
  if (only && !only.includes(k)) continue;
  const gs = games(data, N, { player: v.fp }, v.eco);
  const r = fsum(gs);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  console.log(line(k, r) + ` · NW P ¥${Math.round(avg(gs.map(g=>g.nw.player))/1000)}k R ¥${Math.round(avg(gs.map(g=>g.nw.rival))/1000)}k`);
}
