// v16 regression targets for the game's npm run balance. PLAYER = tier-1 habits (rival.rules + rival.v10 + fights.rival + tier 1's eco keys,
// i.e. placeAware) with NO fighter cap, every tier. RIVAL = tier N from the export (tiers without own fight keys: fights.rival, no cap).
// Seeds 1..N, that tier's first-mover cash, attacker-income sim fix on (as the game). Usage: FIX=1 hregress_v16.ts [N] > balance-targets-v16.json
import { fightData, botGames, stat, type Bot } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 500);
const t1 = RAW.rivalTiers.tiers[0];
const noCap = { ...(RAW.fights.rival as any), style: 'rival', matchMax: 5, matchLowest2: true, dismissAbove: true, maxFighters: 99 };
const player: Bot = { eco: { ...t1.eco }, fight: noCap };
const out: any = { _about: `Engine regression targets from Simulations/v14_sim (export ${RAW.version}, attacker-income sim fix ${process.env.FIX === '1' ? 'ON' : 'off'}). Player = tier-1 habits incl. tier 1's eco keys (placeAware), no fighter cap; rival = tier N (tiers 1-2 fight by fights.rival without a cap); seeds 1..${N}; that tier's first-mover cash; fights on. Every tier should match the game exactly.`, games: N, tiers: [] };
for (const [i, t] of RAW.rivalTiers.tiers.entries()) {
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
  const gs = botGames(data, N, player, 1, undefined, { eco: t.eco, fight: t.fight ?? noCap });
  const s = stat(gs); const r2 = (x: number) => Math.round(x * 1000) / 1000;
  out.tiers.push({ tier: i + 1, firstMoverStartCash: t.firstMoverStartCash, playerWins: r2(s.win), playerWinsMovingFirst: r2(s.winFirst), playerWinsMovingSecond: r2(s.winSecond),
    fightsPerGame: r2(s.fights), rivalAttacksPerGame: r2(s.rAtt), playerAttacksPerGame: r2(s.pAtt), policeRaidsPlayer: r2(s.policeP), policeRaidsRival: r2(s.policeR),
    avgNetWorthPlayer: Math.round(s.nwP), avgNetWorthRival: Math.round(s.nwR), lossesPlayer: r2(s.bustP), lossesRival: r2(s.bustR) });
}
console.log(JSON.stringify(out, null, 1));
