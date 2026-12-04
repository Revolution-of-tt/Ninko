// v14: why do games end early? Loss reasons per side for a ladder row vs a tier. Usage: hloss.ts <tier> <ladder key substring> [N]
import { readFileSync } from 'fs';
import { fightData, botGames, type Bot } from './hlib';
import { RAW } from './flib';
const t = RAW.rivalTiers.tiers[+process.argv[2] - 1]; const L = JSON.parse(readFileSync('results/ladder_A.json', 'utf8'));
const key = Object.keys(L).find((x) => x.includes(process.argv[3]))!; const N = +(process.argv[4] ?? 300);
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const gs = botGames(fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash }), N, L[key] as Bot, 700001, undefined, { eco: t.eco, fight: t.fight ?? RAW.fights.rival });
const c: Record<string, number> = {};
for (const g of gs) for (const o of ['player', 'rival'] as const) if (g.lost[o]) c[`${o}:${g.lost[o]}`] = (c[`${o}:${g.lost[o]}`] ?? 0) + 1;
console.log(`tier ${t.tier} vs ${key}:`, JSON.stringify(c), `of ${N}`);
