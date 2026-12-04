// v13: "bar / venue / den can't be started before month N" probe. Usage: hunlock.ts '<unlock json>' [extra patch json]
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { games, fsum } from './flib';
import { makeData } from './lib';
const unlock = JSON.parse(process.argv[2] ?? '{}'); const extra = JSON.parse(process.argv[3] ?? '{}');
const mk = (patch: any = {}) => { const d: any = fightData({}, { ...extra, ...patch }); d.unlock = unlock; return d; };
const data = mk();
const B: Record<string, Bot> = JSON.parse(readFileSync('results/bots_phase1.json', 'utf8'));
const R: Record<string, Bot> = JSON.parse(readFileSync('results/rivals.json', 'utf8'));
const N = 300, avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const out: string[] = [`=== unlock ${JSON.stringify(unlock)} ${JSON.stringify(extra)}`];
const m = fsum(games(data, 600)); const gm = games(data, 600);
const m90 = avg(gm.map((g) => { const i = g.ownedShare.findIndex((x) => x >= 0.9); return i < 0 ? 19 : i + 1; }));
const lead6 = gm.filter((g) => (g.nwByMonth.player[5] > g.nwByMonth.rival[5]) === (g.winner === 'player')).length / gm.length;
out.push(`shipped mirror (varied habits): first mover ${pc(m.firstWin)} · fights ${m.fightsPerGame.toFixed(2)} · police ${m.policeRaids.toFixed(2)} · bust ${pc(m.lossShare)} · final NW ${k(m.nwR)} · town 90% owned month ${m90.toFixed(1)} · month-6 leader wins ${pc(lead6)}`);
process.env.PNOISE = '1'; process.env.RNOISE = '1';
for (const [rn, rv] of [['shipped', null], ['r2', R.r2]] as [string, Bot | null][]) {
  for (const pn of ['win1', 'xr2a', 'xr2b']) {
    const s = stat(botGames(data, N, B[pn], 600001, undefined, rv));
    const lo = stat(botGames(mk({ 'turnOrder.firstMoverStartCash': 10800 }), N, B[pn], 600001, undefined, rv));
    out.push(`  rival ${rn.padEnd(8)} vs ${pn.padEnd(5)}: player ${pc(s.win).padStart(6)} [1st ${pc(s.winFirst)} · 2nd ${pc(s.winSecond)}] · attacks P ${s.pAtt.toFixed(1)} R ${s.rAtt.toFixed(1)} | head start ¥10,800 instead: [1st ${pc(lo.winFirst)} · 2nd ${pc(lo.winSecond)}]`);
  }
}
console.log(out.join('\n'));
