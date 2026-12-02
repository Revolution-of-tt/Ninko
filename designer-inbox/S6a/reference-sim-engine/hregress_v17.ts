// v17 regression targets (= v16 + Takeover + offer, rival habits per tier from takeover.rivalFromTier and opportunityRules). Was: v16 regression targets for the game's npm run balance. PLAYER = tier-1 habits (rival.rules + rival.v10 + fights.rival + tier 1's eco keys,
// i.e. placeAware) with NO fighter cap, every tier. RIVAL = tier N from the export (tiers without own fight keys: fights.rival, no cap).
// Seeds 1..N, that tier's first-mover cash, attacker-income sim fix on (as the game). Usage: FIX=1 hregress_v16.ts [N] > balance-targets-v16.json
import { fightData, botGames, stat, type Bot } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 500);
const t1 = RAW.rivalTiers.tiers[0];
const noCap = { ...(RAW.fights.rival as any), style: 'rival', matchMax: 5, matchLowest2: true, dismissAbove: true, maxFighters: 99 };
const TK = (RAW as any).takeover, OR = (RAW as any).opportunityRules;
// The player = tier-1 habits: never takes over (tier 1 < rivalFromTier), takes the offer only from cash in hand.
const player: Bot = { eco: { ...t1.eco, opp: { take: true } } as any, fight: { ...noCap, noTakeover: 1 < (TK?.rivalFromTier ?? 99) } as any };
const rivalOf = (t: any, tier: number): Bot => ({ eco: { ...t.eco, opp: { take: true, save: tier >= (OR?.rivalSavesFromTier ?? 99) ? OR.rivalSaveMonths : 0 } },
  fight: { ...(t.fight ?? noCap), noTakeover: tier < (TK?.rivalFromTier ?? 99) } });
const out: any = { _about: `Engine regression targets from Simulations/v15_sim (export ${RAW.version}, attacker-income sim fix ${process.env.FIX === '1' ? 'ON' : 'off'}). Player = tier-1 habits incl. tier 1's eco keys (placeAware), no fighter cap; rival = tier N (tiers 1-2 fight by fights.rival without a cap); seeds 1..${N}; that tier's first-mover cash; fights on. Rival: never takes over below takeover.rivalFromTier; takes the offer when it can pay, saving for it from opportunityRules.rivalSavesFromTier. Player = tier-1 habits (no takeover, offer only from cash). Every tier should match the game exactly.`, games: N, tiers: [] };
for (const [i, t] of RAW.rivalTiers.tiers.entries()) {
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
  const gs = botGames(data, N, player, 1, undefined, rivalOf(t, i + 1));
  const s = stat(gs); const r2 = (x: number) => Math.round(x * 1000) / 1000;
  out.tiers.push({ tier: i + 1, firstMoverStartCash: t.firstMoverStartCash, playerWins: r2(s.win), playerWinsMovingFirst: r2(s.winFirst), playerWinsMovingSecond: r2(s.winSecond),
    fightsPerGame: r2(s.fights), takeoversPlayer: r2(gs.flatMap((g) => g.fightLog).filter((f: any) => f.takeover && f.attacker === 'player').length / N), takeoversRival: r2(gs.flatMap((g) => g.fightLog).filter((f: any) => f.takeover && f.attacker === 'rival').length / N), offerPlayer: r2(gs.reduce((a, g: any) => a + (g.contracts?.player ?? 0), 0) / N), offerRival: r2(gs.reduce((a, g: any) => a + (g.contracts?.rival ?? 0), 0) / N), rivalAttacksPerGame: r2(s.rAtt), playerAttacksPerGame: r2(s.pAtt), policeRaidsPlayer: r2(s.policeP), policeRaidsRival: r2(s.policeR),
    avgNetWorthPlayer: Math.round(s.nwP), avgNetWorthRival: Math.round(s.nwR), lossesPlayer: r2(s.bustP), lossesRival: r2(s.bustR) });
}
console.log(JSON.stringify(out, null, 1));
