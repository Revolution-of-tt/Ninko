// v13: one rival (shipped, or RIVAL=<file.json>:<name>) vs the whole player ladder. Usage: hladder.ts [N] [ladder.json]
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
const N = +(process.argv[2] ?? 400);
const L: Record<string, Bot | null> = JSON.parse(readFileSync(process.argv[3] ?? 'results/ladder.json', 'utf8'));
const data = fightData(JSON.parse(process.env.CFG ?? '{}'), JSON.parse(process.env.PATCH ?? '{}'));
const rv = process.env.RIVAL ? (JSON.parse(readFileSync(process.env.RIVAL.split(':')[0], 'utf8'))[process.env.RIVAL.split(':')[1]] as Bot) : null;
console.log(`RIVAL = ${process.env.RIVAL ?? 'shipped'} ${process.env.PATCH ?? ''} ${process.env.CFG ?? ''} · ${N} games per row`);
const only = process.env.ONLY;
for (const [name, b] of Object.entries(L)) {
  if (only && !new RegExp(only).test(name)) continue;
  const s = stat(botGames(data, N, b, 600001, undefined, rv));
  console.log(`  ${name.padEnd(44)} player wins ${pc(s.win).padStart(6)} [1st ${pc(s.winFirst)} · 2nd ${pc(s.winSecond)}] · NW ${k(s.nwP)} vs ${k(s.nwR)} · attacks P ${s.pAtt.toFixed(1)} R ${s.rAtt.toFixed(1)} · police ${s.policeP.toFixed(1)}/${s.policeR.toFixed(1)}${s.bustP + s.bustR > 0.004 ? ` · bust P ${pc(s.bustP)} R ${pc(s.bustR)}` : ''}`);
}
