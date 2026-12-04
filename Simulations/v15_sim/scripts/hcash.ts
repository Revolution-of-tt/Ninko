// Cash, income and Net Worth by month (avg) per bot vs a tier. Usage: hcash.ts [N] [tier]
import { readFileSync } from 'fs';
import { fightData, botGames, type Bot } from './hlib';
import { RAW } from './flib';
import { playGame } from './lib';
const N = +(process.argv[2] ?? 100); const tier = +(process.argv[3] ?? 6);
const L: Record<string, Bot> = JSON.parse(readFileSync('results/ladder_step4.json', 'utf8'));
const t = RAW.rivalTiers.tiers[tier - 1];
const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, simFixAttackerIncome: true, simFixPostureNW: true });
const rb: Bot = { eco: { ...t.eco, placeAware: true }, fight: t.fight ?? { ...(RAW.fights.rival as any), maxFighters: 99 } };
process.env.PNOISE = '1'; process.env.RNOISE = '1';
// monkey: capture history via a policy-free run: re-run playGame through botGames but read nwByMonth; cash needs history → patch lib to expose? use GameStats.nwByMonth + our own pass
import { newGame, endMonthSteps } from '../src/engine';
for (const [bn, b] of Object.entries(L)) {
  const gs = botGames(data, N, { eco: { ...b.eco, placeAware: true }, fight: b.fight }, 1500001, undefined, rb) as any[];
  const months = [10, 12, 13, 14, 16, 18];
  const row = months.map((m) => { const xs = gs.map((g) => g.cashByMonth?.player?.[m - 1]).filter((x) => x !== undefined); const ys = gs.map((g) => g.cashByMonth?.rival?.[m - 1]).filter((x) => x !== undefined);
    const inc = gs.map((g) => g.incByMonth?.player?.[m - 1]).filter((x) => x !== undefined);
    const a = (v: number[]) => v.length ? Math.round(v.reduce((p, q) => p + q, 0) / v.length / 1000) : NaN; return `m${m} P ¥${a(xs)}k (inc ${a(inc)}k) R ¥${a(ys)}k`; });
  console.log(bn.padEnd(16), row.join(' | '));
}
