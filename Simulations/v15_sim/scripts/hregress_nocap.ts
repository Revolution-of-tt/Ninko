// v15: like hregress.ts, but tiers without their own fight keys (tiers 1-2) get no fighter cap (maxFighters 99), as the game does (S4b decision).
// SIDE=rival|both decides who gets no cap. Usage: [FIX=1] [SIDE=both] hregress_nocap.ts [N] [tiers]
import { fightData, botGames, stat, type Bot } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 500); const only = (process.argv[3] ?? '1,2').split(',').map(Number);
const both = process.env.SIDE === 'both';
for (const [i, t] of RAW.rivalTiers.tiers.entries()) {
  const tier = i + 1; if (!only.includes(tier)) continue;
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
  const rf = t.fight ?? { ...RAW.fights.rival, maxFighters: 99 };
  const player: Bot | null = both ? { eco: {}, fight: { ...(RAW.fights.rival as any), style: 'rival', matchMax: 5, matchLowest2: true, dismissAbove: true, maxFighters: 99 } } : null;
  const s = stat(botGames(data, N, player, 1, undefined, { eco: t.eco, fight: rf }));
  const r2 = (x: number) => Math.round(x * 1000) / 1000;
  console.log(JSON.stringify({ tier, playerWins: r2(s.win), fightsPerGame: r2(s.fights), rivalAttacksPerGame: r2(s.rAtt), playerAttacksPerGame: r2(s.pAtt), avgNetWorthPlayer: Math.round(s.nwP), avgNetWorthRival: Math.round(s.nwR), lossesRival: r2(s.bustR) }));
}
