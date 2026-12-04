// v15 Step 5 sims: rule variants (data patches) x ladder x rival tiers, with fight stats.
// Variant keys starting with '_' are bot knobs: _rivalFight / _playerFight = FightProfile keys merged into the rival / every ladder bot.
// Usage: [FIX=1] [SEED=] hstep5.ts <variants.json> [N] [tiers] [ladder.json]   · ONLY=<variant substring> · BOTS=<substring,..>
import { readFileSync, writeFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const V: Record<string, Record<string, any>> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const N = +(process.argv[3] ?? 150);
const TIERS = (process.argv[4] ?? '1,3,6').split(',').map(Number);
const L: Record<string, Bot> = JSON.parse(readFileSync(process.argv[5] ?? 'results/ladder_step4.json', 'utf8'));
const BOTS = process.env.BOTS?.split(',');
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const out: any[] = [];
for (const [vn, patch0] of Object.entries(V)) {
  if (process.env.ONLY && !process.env.ONLY.split(',').some((o) => vn === o)) continue;
  const patch: Record<string, any> = {}; const knobs: Record<string, any> = {};
  for (const [kk, v] of Object.entries(patch0)) (kk.startsWith('_') ? knobs : patch)[kk] = v;
  console.log(`=== ${vn}  ${JSON.stringify(patch0)}`);
  for (const tier of TIERS) {
    const t = RAW.rivalTiers.tiers[tier - 1];
    const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}), ...patch });
    const rb: Bot = { eco: { ...t.eco, placeAware: true, ...(knobs._rivalEco ?? {}), ...(tier <= (knobs._lowEcoUpTo ?? 3) && knobs._rivalEcoLow ? knobs._rivalEcoLow : {}) }, fight: { ...(t.fight ?? { ...(RAW.fights.rival as any), maxFighters: 99 }), ...(knobs._rivalFight ?? {}), ...(knobs._lowTierNoTake && tier <= (knobs._closeUpTo ?? 3) ? { noTakeover: true } : {}) } };
    const lines: string[] = [];
    for (const [bn, b0] of Object.entries(L)) {
      if (BOTS && !BOTS.some((x) => bn.includes(x))) continue;
      const b: Bot = { eco: { ...b0.eco, placeAware: true, ...(knobs._playerEco ?? {}), ...(bn.includes('first-timer') ? (knobs._ftEco ?? {}) : {}) }, fight: { ...b0.fight, ...(knobs._playerFight ?? {}) } };
      const gs = botGames(data, N, b, +(process.env.SEED ?? 1500001), undefined, rb); const s = stat(gs);
      const fl = gs.flatMap((g) => g.fightLog.filter((f) => !f.cancelled));
      const tkP = fl.filter((f) => f.takeover && f.attacker === 'player').length / N, tkR = fl.filter((f) => f.takeover && f.attacker === 'rival').length / N;
      // Snowball: how often the family ahead after month 12 wins; and how often the game flips after month 12.
      const lead12 = gs.filter((g) => g.nwByMonth.player.length >= 12);
      const lw = lead12.filter((g) => (g.nwByMonth.player[11] > g.nwByMonth.rival[11]) === (g.winner === 'player')).length / Math.max(1, lead12.length);
      const gap12 = lead12.reduce((a, g) => a + Math.abs(g.nwByMonth.player[11] - g.nwByMonth.rival[11]), 0) / Math.max(1, lead12.length);
      const gapEnd = gs.reduce((a, g) => a + Math.abs(g.nw.player - g.nw.rival), 0) / N;
      const okP = gs.reduce((a, g: any) => a + (g.contracts?.player ?? 0), 0) / N, okR = gs.reduce((a, g: any) => a + (g.contracts?.rival ?? 0), 0) / N;
      const sellP = gs.reduce((a, g) => a + g.sales.player, 0) / N;
      out.push({ variant: vn, tier, bot: bn, ...s, tkP, tkR, okP, okR, sellP, lead12wins: lw, gap12, gapEnd });
      lines.push(`  ${bn.padEnd(16)} win ${pc(s.win).padStart(6)} · fights ${s.fights.toFixed(2)} · R att ${s.rAtt.toFixed(2)} (${pc(s.rAttWin)}) · P att ${s.pAtt.toFixed(2)} (${pc(s.pAttWin)}) · take P${tkP.toFixed(2)}/R${tkR.toFixed(2)} · offer P${okP.toFixed(2)}/R${okR.toFixed(2)} sold ${sellP.toFixed(1)} · m12 leader wins ${pc(lw)} · gap ${k(gap12)}→${k(gapEnd)} · NW ${k(s.nwP)}/${k(s.nwR)} · bust ${pc(s.bustP)}/${pc(s.bustR)}`);
    }
    console.log(` tier ${tier}\n${lines.join('\n')}`);
  }
}
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
