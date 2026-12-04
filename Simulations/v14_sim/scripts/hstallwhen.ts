// v14 Step 4: when bots build stalls and what happens to them. Usage: [FIX=1] hstallwhen.ts <variants.json> <variant> [tier] [N]
import { readFileSync } from 'fs';
import { fightData, botGames, type Bot } from './hlib';
import { RAW } from './flib';
const [vf, vn, tierS, nS] = process.argv.slice(2);
const patch = JSON.parse(readFileSync(vf, 'utf8'))[vn];
const L: Record<string, Bot> = JSON.parse(readFileSync('results/ladder_step4.json', 'utf8'));
const tier = +(tierS ?? 6), N = +(nS ?? 200); const t = RAW.rivalTiers.tiers[tier - 1];
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true } : {}), ...patch });
const rb: Bot = { eco: { ...t.eco, placeAware: true }, fight: t.fight ?? { ...(RAW.fights.rival as any), maxFighters: 99 } };
for (const [bn, b] of Object.entries(L)) {
  const gs = botGames(data, N, { eco: { ...b.eco, placeAware: true }, fight: b.fight }, 1300001, undefined, rb);
  const hist = Array(19).fill(0); let conv = 0, end = 0;
  for (const g of gs) { g.stallMonths!.player.forEach((m) => hist[m]++); conv += g.stallConverted!.player; end += g.stallsEnd!.player; }
  const per = (x: number) => (x / N).toFixed(2);
  console.log(`${bn.padEnd(16)} built/game by month: ${hist.slice(1).map((x, i) => `${i + 1}:${per(x)}`).filter((x) => !x.endsWith(':0.00')).join(' ')} · converted away ${per(conv)} · standing at end ${per(end)}`);
}
