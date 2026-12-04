// v14 regression targets for the game engine (S4): the PLAYER plays the tier-1 rival habits (rival rules + fights.rival, no habit noise),
// the RIVAL plays tier N from the export, seeds 1..N, that tier's first-mover cash. Usage: hregress.ts [N] > balance-targets-v14.json
import { fightData, botGames, stat } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 500);
const out: any = { _about: `Engine regression targets from Simulations/v14_sim (attacker-income sim fix ${process.env.FIX === '1' ? 'ON: Suspicion from an attack never cuts this month\'s payday, as in the game' : 'off'}) (export ${RAW.version}). Player = tier-1 rival habits (rival.rules + rival.v10 + fights.rival, fixed habits), rival = tier N, seeds 1..${N}, first mover's cash of that tier, fights on. A game engine that implements rivalTiers the same way reproduces these numbers exactly; small differences mean a habit is implemented differently.`, games: N, tiers: [] };
for (const t of RAW.rivalTiers.tiers) {
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
  const gs = botGames(data, N, null, 1, undefined, { eco: t.eco, fight: t.fight ?? RAW.fights.rival });
  const s = stat(gs); const r2 = (x: number) => Math.round(x * 1000) / 1000;
  out.tiers.push({ tier: t.tier, firstMoverStartCash: t.firstMoverStartCash, playerWins: r2(s.win), playerWinsMovingFirst: r2(s.winFirst), playerWinsMovingSecond: r2(s.winSecond),
    fightsPerGame: r2(s.fights), rivalAttacksPerGame: r2(s.rAtt), playerAttacksPerGame: r2(s.pAtt), policeRaidsPlayer: r2(s.policeP), policeRaidsRival: r2(s.policeR),
    avgNetWorthPlayer: Math.round(s.nwP), avgNetWorthRival: Math.round(s.nwR), lossesPlayer: r2(s.bustP), lossesRival: r2(s.bustR) });
}
console.log(JSON.stringify(out, null, 1));
