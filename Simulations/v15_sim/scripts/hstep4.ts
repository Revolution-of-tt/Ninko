// v14 Step 4: stall role + grey blocks. Rule variants (data patches) x ladder x rival tiers; every bot and the rival choose
// business + space by real income (placeAware). Each ladder bot also plays a "no stalls" twin.
// Usage: [FIX=1] [SEED=] hstep4.ts <variants.json> [N] [tiers] [ladder.json]   · ONLY=<variant substring>
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const V: Record<string, Record<string, unknown>> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const N = +(process.argv[3] ?? 150);
const TIERS = (process.argv[4] ?? '1,3,6').split(',').map(Number);
const L: Record<string, Bot> = JSON.parse(readFileSync(process.argv[5] ?? 'results/ladder_step4.json', 'utf8'));
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const withEco = (b: Bot, eco: any): Bot => ({ eco: { ...b.eco, ...eco }, fight: b.fight });
for (const [vn, patch] of Object.entries(V)) {
  if (process.env.ONLY && !vn.includes(process.env.ONLY)) continue;
  console.log(`=== ${vn}  ${JSON.stringify(patch)}`);
  for (const tier of TIERS) {
    const t = RAW.rivalTiers.tiers[tier - 1];
    const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}), ...patch });
    const rb: Bot = { eco: { ...t.eco, placeAware: true }, fight: t.fight ?? { ...(RAW.fights.rival as any), maxFighters: 99 } };
    const lines: string[] = [];
    for (const [bn, b0] of Object.entries(L)) {
      const res: string[] = [];
      for (const [tag, b] of [['', withEco(b0, { placeAware: true })], ['noStall', withEco(b0, { placeAware: true, skipTypes: ['stall'] })]] as [string, Bot][]) {
        const gs = botGames(data, N, b, +(process.env.SEED ?? 1300001), undefined, rb); const s = stat(gs);
        const st = avg(gs.map((g) => g.builds.player.stall ?? 0)), rst = avg(gs.map((g) => g.builds.rival.stall ?? 0));
        res.push(tag ? `noStall ${pc(s.win).padStart(6)}` : `${pc(s.win).padStart(6)} [1st ${pc(s.winFirst)}/2nd ${pc(s.winSecond)}] stalls P${st.toFixed(1)}/R${rst.toFixed(1)} · NW ${k(s.nwP)}/${k(s.nwR)} · R lost ${pc(s.bustR)}`);
      }
      lines.push(`  ${bn.padEnd(22)} ${res.join(' · ')}`);
    }
    console.log(` tier ${tier}\n${lines.join('\n')}`);
  }
}
