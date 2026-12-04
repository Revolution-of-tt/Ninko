// v13: how steep is skill → win rate? (A) player reserve sweep vs the shipped rival; (B) rival variants vs a ladder of players.
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, type Bot } from './hlib';
const data = fightData({});
const N = +(process.argv[2] ?? 400);
const B: Record<string, Bot> = JSON.parse(readFileSync('results/bots_phase1.json', 'utf8'));
const RF = (data as any).fights.rival;
const G3 = { style: 'guarded', keepFree: 3 } as any;
const cell = (p: Bot | null, r?: Bot | null) => { const s = stat(botGames(data, N, p, 400001, undefined, r)); return `${pc(s.win).padStart(6)}${s.bustP + s.bustR > 0.004 ? ` (bust P ${pc(s.bustP)} R ${pc(s.bustR)})` : ''} [1st ${pc(s.winFirst)} 2nd ${pc(s.winSecond)}]`; };
if (process.argv[3] !== 'B') {
  console.log('(A) player = rival habits + keeps 3 free, with cash reserve r months, vs shipped rival (reserve 2)');
  for (const r of [2, 1.75, 1.5, 1.25, 1, 0.75, 0.5, 0.25, 0]) console.log(`  r=${r}`.padEnd(10), cell({ eco: { reserveMonths: r }, fight: G3 }));
}
if (process.argv[3] !== 'A') {
  const rivals: Record<string, Bot | null> = {
    'shipped (res 2)': null, 'res 1.5': { eco: { reserveMonths: 1.5 }, fight: RF }, 'res 1': { eco: { reserveMonths: 1 }, fight: RF },
    'res 0.5': { eco: { reserveMonths: 0.5 }, fight: RF }, 'plays like win1': { eco: B.win1.eco, fight: RF }, 'win1 exactly (never attacks)': B.win1,
  };
  const players: Record<string, Bot | null> = {
    'first-timer A (rival habits, 0 free)': { eco: {}, fight: { style: 'peaceful' } as any },
    'first-timer B (1 block/month, Mid fees, 0 free)': { eco: { buyPerMonth: 1, fees: 'M', bribeAt: 999 }, fight: { style: 'peaceful' } as any },
    'first-timer C (cautious: reserve 3, 1 free)': { eco: { reserveMonths: 3 }, fight: { style: 'guarded', keepFree: 1 } as any },
    'shipped-rival clone': null, 'careful + 3 free (res 1)': { eco: { reserveMonths: 1 }, fight: G3 }, 'best fixed style (win1)': B.win1,
  };
  for (const [rn, rb] of Object.entries(rivals)) {
    console.log(`(B) RIVAL = ${rn}`);
    for (const [pn, pb] of Object.entries(players)) console.log('   ', pn.padEnd(48), cell(pb, rb));
  }
}
