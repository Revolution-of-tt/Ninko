import fs from 'fs'; import { makeData, run, pct } from './lib';
const raw = JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const steps = JSON.parse(process.argv[3]); const N = Number(process.argv[4] ?? 600);
for (const hs of steps) { const r0 = JSON.parse(JSON.stringify(raw)); r0.turnOrder.firstMoverStartCash = hs; const d = makeData({}, r0);
  const a = run(d, N), b = run(d, N, {}, 1, true); console.log(`${hs}: identical ${pct(a.firstWin)} · varied ${pct(b.firstWin)}`); }
