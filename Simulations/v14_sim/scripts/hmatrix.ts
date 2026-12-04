// v13: payoff matrix (player style × rival style) under a rule patch, then the rival's best MIX of styles
// (the mix that keeps the best counter-style's win rate lowest; solved by fictitious play).
// Usage: hmatrix.ts <players.json> <rivals.json> <rival names, comma> [N]
import { readFileSync, writeFileSync } from 'fs';
import { fightData, botGames, stat, type Bot } from './hlib';
const P: Record<string, Bot> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const RA: Record<string, Bot> = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const rn = process.argv[4].split(','), pn = Object.keys(P), N = +(process.argv[5] ?? 150);
const data = fightData({}, JSON.parse(process.env.PATCH ?? '{}'));
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const M = pn.map((p, i) => rn.map((r, j) => stat(botGames(data, N, P[p], 5000 + i * 37 + j * 11, undefined, RA[r])).win));
console.log('player win %'.padEnd(10) + rn.map((r) => r.padStart(6)).join(''));
pn.forEach((p, i) => console.log(p.padEnd(10) + M[i].map((x) => (x * 100).toFixed(0).padStart(6)).join('')));
console.log('best ctr'.padEnd(10) + rn.map((_, j) => (Math.max(...pn.map((_, i) => M[i][j])) * 100).toFixed(0).padStart(6)).join(''));
// fictitious play: rival minimises, player maximises
const rc = rn.map(() => 0), pc2 = pn.map(() => 0); rc[0] = 1; pc2[0] = 1;
for (let it = 0; it < 20000; it++) {
  const pv = pn.map((_, i) => rn.reduce((a, _, j) => a + M[i][j] * rc[j], 0)); pc2[pv.indexOf(Math.max(...pv))]++;
  const rv = rn.map((_, j) => pn.reduce((a, _, i) => a + M[i][j] * pc2[i], 0)); rc[rv.indexOf(Math.min(...rv))]++;
}
const rs = rc.reduce((a, b) => a + b, 0), mix = rc.map((x) => x / rs);
const val = Math.max(...pn.map((_, i) => rn.reduce((a, _, j) => a + M[i][j] * mix[j], 0)));
console.log(`rival mix: ${rn.map((r, j) => (mix[j] > 0.02 ? `${r} ${(mix[j] * 100).toFixed(0)}%` : '')).filter(Boolean).join(' · ')} → best counter-style in this set wins ${(val * 100).toFixed(1)}%`);
console.log('each player style vs the mix: ' + pn.map((p, i) => `${p} ${(rn.reduce((a, _, j) => a + M[i][j] * mix[j], 0) * 100).toFixed(0)}`).join(' · '));
writeFileSync('/tmp/mix.json', JSON.stringify(Object.fromEntries(rn.map((r, j) => [r, mix[j]]).filter(([, w]) => (w as number) > 0.02))));
