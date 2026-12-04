import fs from 'fs';
import { makeData, run, pct, fmt, yen } from './lib';
const cfg = JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const steps = JSON.parse(process.argv[3]); const N = Number(process.argv[4] ?? 600);
for (const hs of steps) { const r = run(makeData({ ...cfg, 'turnOrder.firstMoverStartCash': hs }), N, {}, 1, true);
  console.log(`${hs}: first wins ${pct(r.firstWin)} · fill ${fmt(r.fillMonth)} (${pct(r.filledShare)}) · 90% owned m${fmt(r.month90)} · dens ${fmt(r.densPerFamily,2)} · venues ${fmt(r.venuesPerFamily,2)} · converts ${fmt(r.convertsPerFamily,1)} · raids ${fmt(r.raidsPerFamily,2)} · NW ${yen(r.nwFirst)}/${yen(r.nwSecond)} · losses ${pct(r.lossShare)}`); }
