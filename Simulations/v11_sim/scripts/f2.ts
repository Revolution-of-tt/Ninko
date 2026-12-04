// Sweep: each arg is a JSON config {name, fights:{...rules, rival:{...}}}. Runs 5 matchups.
import { fightData, games, fsum, line, FP } from './flib';
const N = Number(process.env.N ?? 300);
const only = (process.env.ONLY ?? 'mirror,peaceful,guarded,raider,adaptive').split(',');
for (const arg of process.argv.slice(2)) {
  const cfg = JSON.parse(arg);
  const data = fightData(cfg.fights ?? {});
  console.log(`== ${cfg.name}`);
  for (const k of only) {
    const fp = k === 'mirror' ? {} : { player: { ...(FP as any)[k], ...(cfg.player ?? {}) } };
    const r = fsum(games(data, N, fp));
    console.log(line(k, r) + ` · tgt ${Object.entries(r.targets).map(([a, b]) => `${a}:${(b / r.n).toFixed(2)}`).join(' ')}`);
  }
}
