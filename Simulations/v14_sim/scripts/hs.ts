import { makeData, run, pct, fmt } from './lib';
const cfg = JSON.parse(process.argv[2]); const steps = JSON.parse(process.argv[3]); const N = Number(process.argv[4] ?? 1000);
const line: string[] = [];
for (const hs of steps) { const r = run(makeData({ ...cfg, 'turnOrder.firstMoverStartCash': hs }), N, {}, 1, true); line.push(`${hs}:${pct(r.firstWin)}`); }
console.log(JSON.stringify(cfg['land.priceRisePerBlockSold']), line.join('  '));
