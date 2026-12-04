import { readFileSync } from 'fs';
import { fightData, botGames, type Bot } from './hlib';
import { RAW } from './flib';
const L: Record<string, Bot> = JSON.parse(readFileSync('results/ladder_step4.json', 'utf8'));
const t = RAW.rivalTiers.tiers[5];
process.env.PNOISE = '1'; process.env.RNOISE = '1';
for (const opp of [false, true]) {
  const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, simFixAttackerIncome: true, simFixPostureNW: true, takeover: { from: 13 },
    ...(opp ? { opportunities: [{ id: 'x', month: 14, cost: 60000, perMonth: 20000 }] } : {}) });
  const rb: Bot = { eco: { ...t.eco, placeAware: true }, fight: t.fight! };
  const b = L['tata-v2S'];
  const gs = botGames(data, 40, { eco: { ...b.eco, placeAware: true, ...(opp ? { opp: { take: true, sell: true, save: 1 } } : {}) } as any, fight: b.fight }, 1500001, undefined, rb) as any[];
  const avg = (f: (g: any) => number) => Math.round(gs.reduce((a, g) => a + f(g), 0) / gs.length / 100) / 10;
  console.log(opp ? 'OPP' : 'BASE', 'took', avg((g) => g.contracts.player * 1000), 'k-ish');
  for (const m of [12, 13, 14, 15, 16, 18]) console.log(` m${m} cashP ${avg((g) => g.cashByMonth.player[m - 1])}k incP ${avg((g) => g.incByMonth.player[m - 1])}k nwP ${avg((g) => g.nwByMonth.player[m - 1])}k nwR ${avg((g) => g.nwByMonth.rival[m - 1])}k`);
  console.log(' final nwP', avg((g) => g.nw.player), 'nwR', avg((g) => g.nw.rival), 'sales', avg((g) => g.sales.player * 1000), 'boughtR', avg((g) => g.bought.rival * 1000));
}
