// v13: population fairness + pacing for a rule variant. Pool = the variant's self-play champions + strong styles from other
// searches + a careful player. Every ordered pair plays; habits vary a little per game. Usage: hfair.ts <tag> [games per pair]
import { readFileSync } from 'fs';
import { fightData, botGames, pc, k, type Bot } from './hlib';
const tag = process.argv[2], NP = +(process.argv[3] ?? 40);
const S = JSON.parse(readFileSync(`results/self_${tag}.json`, 'utf8'));
const B: Record<string, Bot> = JSON.parse(readFileSync('results/bots_phase1.json', 'utf8'));
const pool: Bot[] = process.env.POOL ? Object.values(JSON.parse(readFileSync(process.env.POOL, 'utf8')) as Record<string, Bot>) : [...S.champs, B.win1, B.peace, B.xr2a, B.xr2b, { eco: { reserveMonths: 1 }, fight: { style: 'guarded', keepFree: 3 } as any }];
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
Object.assign(S.patch, JSON.parse(process.env.EXTRA ?? '{}'));
const sc = S.patch['start.cash'] ?? 12000;
const out = [`=== ${tag} ${JSON.stringify(S.patch)} · pool of ${pool.length} styles, ${pool.length * pool.length * NP} games per row`];
function row(name: string, extra: Record<string, unknown>) {
  const d = fightData({}, { ...S.patch, ...extra });
  let n = 0, fw = 0, fights = 0, nw = 0, m90 = 0, lead6 = 0, close = 0, venues = 0, dens = 0, police = 0, pf = 0;
  pool.forEach((p, i) => pool.forEach((r, j) => {
    for (const g of botGames(d, NP, p, 3000 + i * 131 + j * 17, undefined, r)) {
      n++; fw += +(g.winner === g.first); const fl = g.fightLog.filter((f) => !f.cancelled); fights += fl.length; pf += +(fl.length > 0);
      nw += (g.nw.player + g.nw.rival) / 2; const i90 = g.ownedShare.findIndex((x) => x >= 0.9); m90 += i90 < 0 ? 19 : i90 + 1;
      lead6 += +((g.nwByMonth.player[5] > g.nwByMonth.rival[5]) === (g.winner === 'player'));
      close += +(Math.abs(g.nw.player - g.nw.rival) / Math.max(g.nw.player, g.nw.rival) < 0.1);
      venues += ((g.builds.player.ent ?? 0) + (g.builds.rival.ent ?? 0)) / 2; dens += ((g.builds.player.gam ?? 0) + (g.builds.rival.gam ?? 0)) / 2; police += (g.raids.player + g.raids.rival) / 2;
    }
  }));
  out.push(`  ${name.padEnd(34)} first mover wins ${pc(fw / n)} · fights ${(fights / n).toFixed(2)} (in ${pc(pf / n)} of games) · NW ${k(nw / n)} · town 90% month ${(m90 / n).toFixed(1)} · month-6 leader wins ${pc(lead6 / n)} · finishes within 10%: ${pc(close / n)} · venues ${(venues / n).toFixed(1)} dens ${(dens / n).toFixed(1)} per family · police ${(police / n).toFixed(2)}`);
}
for (const d of (process.env.HS ?? '0,400,850,1300,1700,2100').split(',').map(Number)) row(`first mover starts −¥${d}`, { 'turnOrder.firstMoverStartCash': sc - d });
for (const d of (process.env.ALT ?? '0').split(',').map(Number)) row(`alternate first mover, month-1 mover −¥${d}`, { 'turnOrder.firstMoverStartCash': sc - d, 'turnOrder.alternate': true });
console.log(out.join('\n'));
