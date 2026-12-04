import fs from 'fs';
import { makeData, run, profile, pct, yen, fmt } from './lib';
import type { Profile } from '../src/engine/rival';
const cfg = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const N = Number(process.argv[3] ?? 600);
const list: [string, Partial<Profile>][] = JSON.parse(process.argv[4]);
const d = makeData(cfg);
for (const [name, change] of list) {
  const r = run(d, N, { player: profile(d, change) });
  console.log(`| ${name} | ${pct(r.playerWin)} | ${yen(r.nwPlayer)} | ${yen(r.nwRival)} | ${pct(r.playerLossShare)} | ${fmt(r.densPerFamily,2)} |`);
}
