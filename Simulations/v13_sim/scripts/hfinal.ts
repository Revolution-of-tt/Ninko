// v14 check: read the rival tiers from the EXPORT (DATA=<export_v14>/game-data.json) and play each tier against the player ladder,
// with that tier's first-mover cash. Also reports fights, police raids, bankruptcies, pacing. Usage: hfinal.ts [N] [ladder.json] [tier]
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 300);
const L: Record<string, Bot | null> = JSON.parse(readFileSync(process.argv[3] ?? 'results/ladder_A.json', 'utf8'));
const only = process.argv[4] ? +process.argv[4] : 0;
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
for (const t of RAW.rivalTiers.tiers) {
  if (only && t.tier !== only) continue;
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash });
  const rb: Bot = { eco: t.eco, fight: t.fight ?? (RAW.fights.rival as any) };
  console.log(`TIER ${t.tier} "${t.name}" · first mover ¥${t.firstMoverStartCash} · ${N} games per row`);
  for (const [name, b] of Object.entries(L)) {
    const gs = botGames(data, N, b, 700001, undefined, rb); const s = stat(gs);
    const m90 = avg(gs.map((g) => { const i = g.ownedShare.findIndex((x) => x >= 0.9); return i < 0 ? 19 : i + 1; }));
    console.log(`  ${name.padEnd(44)} player ${pc(s.win).padStart(6)} [1st ${pc(s.winFirst)} · 2nd ${pc(s.winSecond)}] · fights ${s.fights.toFixed(1)} (rival starts ${s.rAtt.toFixed(1)}) · police P ${s.policeP.toFixed(2)} R ${s.policeR.toFixed(2)} · bust ${pc(s.bustP + s.bustR)} · NW ${k(s.nwP)}/${k(s.nwR)} · 90% m${m90.toFixed(1)}`);
  }
}
