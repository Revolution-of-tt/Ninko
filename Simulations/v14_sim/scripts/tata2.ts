// Grid of human-like raiders: sustainable raiding (Trust floor, Suspicion cap), war chest k.
import { fightData, games, fsum, line, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const cfg = JSON.parse(process.argv[2] ?? '{}');
const patch = JSON.parse(process.argv[3] ?? '{}');
const N = Number(process.argv[4] ?? 300);
const data = fightData(cfg, patch);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export function tataFP(k: number, edge: number, extra: Partial<FightProfile> = {}): FightProfile {
  return { ...FP.raider, keepFree: k, maxFighters: 30, minChance: 0.65, maxSuspicion: 80, trustFloor: 40, minEdge: edge, reserveMonths: 0.5, ...extra } as FightProfile;
}
const rows: [string, FightProfile, any][] = [];
for (const k of (process.env.KS ?? '3,6,10').split(',').map(Number))
  for (const edge of (process.env.EDGES ?? '0,0.5').split(',').map(Number))
    for (const bz of (process.env.BZ ?? 'all,villagesFirst').split(','))
      rows.push([`k${k} edge${edge} ${bz}`, tataFP(k, edge), { reserveMonths: 1, fees: 'L', buyZones: bz, bribeAt: 70 }]);
for (const [k, fp, eco] of rows) {
  const gs = games(data, N, { player: fp }, eco);
  const r = fsum(gs);
  console.log(line(k, r) + ` · NW P ¥${Math.round(avg(gs.map(g => g.nw.player)) / 1000)}k R ¥${Math.round(avg(gs.map(g => g.nw.rival)) / 1000)}k · trust0 ${gs.filter(g=>g.lost.player==='trust').length}`);
}
