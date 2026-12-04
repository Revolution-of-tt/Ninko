// Head-start sweep with fights on. Usage: hs3.ts '<fights cfg>' '<patch>' '[firstMoverCash...]' [N]
import { fightData, games, fsum } from './flib';
import { summarize } from './lib';
const [c, p, hsJ, n] = process.argv.slice(2);
const N = Number(n ?? 800);
for (const hs of JSON.parse(hsJ)) {
  const data = fightData(JSON.parse(c), { ...JSON.parse(p), 'turnOrder.firstMoverStartCash': hs });
  const gs = games(data, N);
  const r = fsum(gs), s = summarize(gs) as any;
  console.log(`${p} hs ${hs}: first ${(r.firstWin * 100).toFixed(1)}% · fights ${r.fightsPerGame.toFixed(2)} · police ${r.policeRaids.toFixed(2)} · bust ${(r.lossShare * 100).toFixed(1)}% · 90% owned m${s.month90?.toFixed?.(1)} · NW ¥${Math.round(r.nwR / 1000)}k`);
}
