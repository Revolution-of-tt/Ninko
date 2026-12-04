// v14 Step 4: fairness of a grey-block rule. Pool of strong styles (ladder_step3 strong + Tata v2S + the tier-6 rival habits as a style),
// every ordered pair from both seats, all placeAware; first mover starts with ¥(12000 - HS). Also "grey luck": when one family ends
// with more businesses next to a matching grey block, how often does it win (with the rule vs without; probe = the Gb table).
// Usage: [FIX=1] hfairgrey.ts <variants.json> [games per pair] [HS]
import { readFileSync } from 'fs';
import { fightData, botGames, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const V: Record<string, Record<string, unknown>> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const NP = +(process.argv[3] ?? 30), HS = +(process.argv[4] ?? 2200);
const L = JSON.parse(readFileSync('results/ladder_step3.json', 'utf8'));
const t6 = RAW.rivalTiers.tiers[5];
const pool: Record<string, Bot> = { tata: L['tata-v2S (Shops m8)'], v3: L['strong: v3'], z3b: L['strong: z3b'], xr2b: L['strong: xr2b'], L46: L['strong: L46_3'], rival6: { eco: t6.eco, fight: t6.fight } };
for (const b of Object.values(pool)) b.eco = { ...b.eco, placeAware: true };
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const probe = { PORT: { bar: 1.2 }, OFF: { rest: 1.2 }, FAC: { stall: 1.5 } };
for (const [vn, patch] of Object.entries(V)) {
  const d = fightData({}, { 'turnOrder.firstMoverStartCash': 12000 - HS, greyProbe: probe, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}), ...patch });
  let n = 0, fw = 0, more = 0, moreWin = 0, gb = 0, nw = 0; const styleWins: Record<string, number[]> = {};
  const names = Object.keys(pool);
  names.forEach((a, i) => names.forEach((b, j) => {
    for (const g of botGames(d, NP, pool[a], 5000 + i * 131 + j * 17, undefined, pool[b])) {
      n++; fw += +(g.winner === g.first); nw += (g.nw.player + g.nw.rival) / 2;
      gb += (g.greyBiz!.player + g.greyBiz!.rival) / 2;
      const diff = g.greyBiz!.player - g.greyBiz!.rival;
      if (diff !== 0) { more++; moreWin += +((diff > 0) === (g.winner === 'player')); }
      (styleWins[a] ??= []).push(+(g.winner === 'player')); (styleWins[b] ??= []).push(+(g.winner === 'rival'));
    }
  }));
  const sw = Object.entries(styleWins).map(([s, xs]) => `${s} ${pc(xs.reduce((x, y) => x + y, 0) / xs.length)}`).join(' · ');
  console.log(`${vn.padEnd(44)} first mover ${pc(fw / n)} · grey-matched businesses ${(gb / n).toFixed(2)}/family · family with more of them wins ${pc(moreWin / more)} (${pc(more / n)} of games) · NW ${k(nw / n)} · styles: ${sw}`);
}
