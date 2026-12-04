// v14 Step 3: rival fixes. Plays rival variants (patches on the export's tiers) against a ladder.
// Usage: DATA=<export_v14>/game-data.json npx tsx scripts/hstep3.ts <variants.json> [N] [tiers e.g. 4,5,6] [ladder.json]   · ONLY=<variant substring>
// variants.json: { "<name>": { "<tier>": { "eco": {...}, "fight": {...} } } }  (keys replace the tier's; "{}" = the export as is)
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const V: Record<string, Record<string, { eco?: any; fight?: any }>> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const N = +(process.argv[3] ?? 150);
const TIERS = (process.argv[4] ?? '4,5,6').split(',').map(Number);
const L: Record<string, Bot> = JSON.parse(readFileSync(process.argv[5] ?? 'results/ladder_step3.json', 'utf8'));
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
for (const [vn, patch] of Object.entries(V)) {
  if (process.env.ONLY && !vn.includes(process.env.ONLY)) continue;
  console.log(`=== ${vn}`);
  for (const tier of TIERS) {
    const t = RAW.rivalTiers.tiers.find((x: any) => x.tier === tier);
    const pt = patch[String(tier)] ?? {};
    const baseFight = t.fight ?? (RAW.fights.rival as any);
    const rb: Bot = { eco: { ...t.eco, ...(pt.eco ?? {}) }, fight: { ...baseFight, ...(pt.fight ?? {}) } };
    const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
    const cells: string[] = []; let fightsStrong: number[] = [];
    for (const [bn, b] of Object.entries(L)) {
      const gs = botGames(data, N, b, +(process.env.SEED ?? 700001), undefined, rb); const s = stat(gs);
      const rShops = avg(gs.map((g) => g.zoneBuys.rival.SHO.length));
      const lateR = avg(gs.map((g) => g.fightLog.filter((f) => !f.cancelled && f.attacker === 'rival' && f.month >= 13).length));
      if (bn.startsWith('strong') || bn.startsWith('tata')) fightsStrong.push(s.fights);
      cells.push(`  ${bn.padEnd(26)} ${pc(s.win).padStart(6)} · fights ${s.fights.toFixed(1)} (R ${s.rAtt.toFixed(1)}, R won ${pc(s.rAttWin)}, R m13+ ${lateR.toFixed(1)}) · R shops ${rShops.toFixed(1)} · police P${s.policeP.toFixed(2)}/R${s.policeR.toFixed(2)} · R lost ${pc(s.bustR)} · P bust ${pc(s.bustP)} · NW ${k(s.nwP)}/${k(s.nwR)}`);
    }
    console.log(` tier ${tier} · fights vs strong/tata avg ${avg(fightsStrong).toFixed(1)}`);
    console.log(cells.join('\n'));
  }
}
