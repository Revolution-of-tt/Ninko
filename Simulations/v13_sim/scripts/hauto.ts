// v13 loss autopsy: where does a bot's lead over the rival come from?
// Usage: hauto.ts <bots.json: {name: Bot}> [N]   Paired seeds: bot vs rival, the same bot without fights, and rival clone vs rival.
import { readFileSync } from 'fs';
import { fightData, botGames, stat, row, k, pc, type Bot } from './hlib';
const bots: Record<string, Bot> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const N = +(process.argv[3] ?? 600);
const data = fightData(JSON.parse(process.env.CFG ?? '{}'), JSON.parse(process.env.PATCH ?? '{}'));
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const base = botGames(data, N, null, 900001);
console.log(row('rival clone', stat(base)));
for (const [name, bot] of Object.entries(bots)) {
  const gs = botGames(data, N, bot, 900001);
  const r = stat(gs);
  console.log('\n' + row(name, r));
  const own = avg(gs.map((g, i) => g.nw.player - base[i].nw.player));
  const push = avg(gs.map((g, i) => base[i].nw.rival - g.nw.rival));
  console.log(`  lead vs a rival clone in the same seat: own growth ${k(own)} + rival pushed down ${k(push)}`);
  const ms = [3, 6, 9, 12, 15, 18];
  console.log('  median NW by month  P: ' + ms.map((m) => `m${m} ${k(med(gs.map((g) => g.nwByMonth.player[m - 1] ?? 0)))}`).join(' ') + '\n                      R: ' + ms.map((m) => `m${m} ${k(med(gs.map((g) => g.nwByMonth.rival[m - 1] ?? 0)))}`).join(' '));
  const lead = (m: number) => gs.filter((g) => (g.nwByMonth.player[m - 1] > g.nwByMonth.rival[m - 1]) === (g.winner === 'player')).length / N;
  const changes = avg(gs.map((g) => { let c = 0; for (let m = 3; m < 18; m++) if ((g.nwByMonth.player[m] > g.nwByMonth.rival[m]) !== (g.nwByMonth.player[m - 1] > g.nwByMonth.rival[m - 1])) c++; return c; }));
  console.log(`  leader at month 6 / 9 / 12 wins: ${pc(lead(6))} / ${pc(lead(9))} / ${pc(lead(12))} · lead changes after month 3: ${changes.toFixed(2)}`);
  console.log(`  builds P: ${['stall', 'rest', 'bar', 'ent', 'gam'].map((b) => `${b} ${avg(gs.map((g) => g.builds.player[b] ?? 0)).toFixed(1)}`).join(' ')} · converts ${avg(gs.map((g) => g.converts.player)).toFixed(1)} · blocks ${avg(gs.map((g) => g.bought.player)).toFixed(1)} | R: ${['stall', 'rest', 'bar', 'ent', 'gam'].map((b) => `${b} ${avg(gs.map((g) => g.builds.rival[b] ?? 0)).toFixed(1)}`).join(' ')} · blocks ${avg(gs.map((g) => g.bought.rival)).toFixed(1)}`);
  if (r.pAtt > 0) {
    const peace = stat(botGames(data, N, { eco: bot.eco, fight: { ...bot.fight, style: 'guarded' } }, 900001));
    console.log(`  same bot, never attacks (keeps its free men): win ${pc(peace.win)} → attacking is worth ${((r.win - peace.win) * 100).toFixed(1)} pts`);
    const fl = gs.flatMap((g) => g.fightLog.filter((f) => !f.cancelled && f.attacker === 'player'));
    const t: Record<string, number> = {}; for (const f of fl) t[f.target] = (t[f.target] ?? 0) + 1;
    console.log(`  its attacks: ${Object.entries(t).map(([a, b]) => `${a} ${(b / N).toFixed(2)}`).join(' ')} · avg fighters ${avg(fl.map((f) => f.fighters)).toFixed(1)} · avg month ${avg(fl.map((f) => f.month)).toFixed(1)}`);
  }
}
