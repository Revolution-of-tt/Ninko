// v14: list games the rival lost by a loss rule (bankrupt / Trust 0), for a rival variant. Usage: hrlost.ts <variants.json> <variant> <tier> <ladder bot> [N]
import { readFileSync } from 'fs';
import { fightData, botGames, type Bot } from './hlib';
import { RAW } from './flib';
const [vf, vn, tier, bn, n] = process.argv.slice(2);
const pt = JSON.parse(readFileSync(vf, 'utf8'))[vn][tier] ?? {};
const t = RAW.rivalTiers.tiers.find((x: any) => x.tier === +tier);
const rb: Bot = { eco: { ...t.eco, ...(pt.eco ?? {}) }, fight: { ...(t.fight ?? RAW.fights.rival), ...(pt.fight ?? {}) } };
const b = JSON.parse(readFileSync('results/ladder_step3.json', 'utf8'))[bn];
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash, ...(process.env.FIX === '1' ? { simFixAttackerIncome: true, simFixPostureNW: true } : {}) });
const gs = botGames(data, +(n ?? 300), b, +(process.env.SEED ?? 1200001), undefined, rb);
gs.forEach((g, i) => { if (g.lost.rival) console.log(`game ${i} seed ${+(process.env.SEED ?? 1200001) + i}: rival lost by ${g.lost.rival} · minCash ${g.minCash.rival} · rival attacks ${g.fightLog.filter(f => f.attacker === 'rival' && !f.cancelled).map(f => 'm' + f.month + (f.won ? ' won' : ' lost')).join(', ')} · Shops m${g.zoneBuys.rival.SHO.join(",")} · ended month ${g.nwByMonth.rival.length} · police raids m${g.raidMonths.rival.join(",")}`); });
