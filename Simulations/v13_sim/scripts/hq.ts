// v13: rival end-state spread vs given bots. Usage: hq.ts <bots.json> name1,name2 [N]
import { readFileSync } from 'fs';
import { fightData, botGames, stat, row, type Bot } from './hlib';
const B: Record<string, Bot> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const data = fightData(JSON.parse(process.env.CFG ?? '{}'), JSON.parse(process.env.PATCH ?? '{}'));
const N = +(process.argv[4] ?? 500);
const q = (xs: number[], p: number) => Math.round([...xs].sort((a, b) => a - b)[Math.floor(p * (xs.length - 1))] / 1000);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
for (const n of process.argv[3].split(',')) {
  const gs = botGames(data, N, n === 'clone' ? null : B[n], 900001); const r = gs.map((g) => g.nw.rival), p = gs.map((g) => g.nw.player);
  console.log(row(n, stat(gs)));
  console.log('   rival final NW p5/p10/p50/p90', q(r, .05), q(r, .1), q(r, .5), q(r, .9), '· player p10/p50/p90', q(p, .1), q(p, .5), q(p, .9), '· rival ≤ ¥225k:', (gs.filter((g) => g.nw.rival <= 225000).length / N * 100).toFixed(1) + '%',
    '· rival ends with no venue and no den:', (gs.filter((g) => !(g.builds.rival.ent) && !(g.builds.rival.gam)).length / N * 100).toFixed(0) + '%', '· rival stalls built', avg(gs.map((g) => g.builds.rival.stall ?? 0)).toFixed(1), '· P builds', ['stall', 'rest', 'bar', 'ent', 'gam'].map((b) => `${b} ${avg(gs.map((g) => g.builds.player[b] ?? 0)).toFixed(1)}`).join(' '));
}
