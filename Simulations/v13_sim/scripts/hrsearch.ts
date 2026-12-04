// v13 rival v2 search: evolve the RIVAL's habits (economy + defence + attack rules + adaptive posture) against a panel
// of strong player bots (results/panel.json). Fitness = 0.5 × mean + 0.5 × worst rival win rate over the panel − bust penalty.
// Usage: hrsearch.ts <tag> <rngseed>   Resumable (pop in /tmp/hr_<tag>_pop.json); FINAL=1 re-tests on unseen games.
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { fightData, botGames, stat, type Bot } from './hlib';
import { createRng } from '../src/engine';
const [tag, seedS] = process.argv.slice(2);
const data = fightData(JSON.parse(process.env.CFG ?? '{}'), JSON.parse(process.env.PATCH ?? '{}'));
const PANEL: Record<string, Bot> = JSON.parse(readFileSync(process.env.PANEL ?? 'results/panel.json', 'utf8'));
const rng = createRng(Number(seedS ?? 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(rng.next() * xs.length)];
const G: Record<string, any[]> = {
  reserveMode: ['months', 'safe'], reserveMonths: [0.25, 0.5, 0.75, 1, 1.5, 2], bribeAt: [60, 70, 80, 90], fees: ['rival', 'L', 'M', 'H'], minBuildIncome: [0, 900], minBuildIncomeUntil: [0, 5, 8],
  feeHighAt: [85, 95, 101], feeLowAt: [50, 70, 80], buildPick: ['income', 'noGambling'], maxDens: [1, 2, 99], maxVenues: [1, 2, 4, 99],
  patience: [0, 1, 2, 3], saveBlocksBuy: [false, true], buyZones: ['all', 'emptyThenShops'], buyPerMonth: [2, 3, 99], buyFirst: [false, true],
  convert: [true, false], convertMinGain: [1.3, 1.5, 2, 3], convertMinMonths: [3, 4, 5], convertWhen: ['beforeBuy', 'afterBuy'], skipGamblingBelowTrust: [40, 60],
  buildMinMonths: [3, 4, 5], densFrom: [0, 6, 10], endgameFees: [false, true],
  f_matchMax: [3, 5, 8, 12], f_chestRatio: [0.3, 0.5, 0.75, 1], f_chestAfterHit: [0, 3, 5, 8], f_baseChest: [1, 2, 3], f_weakAt: [1, 2, 4, 99],
  f_minChance: [0.55, 0.6, 0.65, 0.7], f_strikeBackChance: [0.45, 0.5, 0.6], f_minSwing: [0, 4000, 8000, 12000], f_minEdge: [0.5, 1, 1.5, 2],
  f_maxFighters: [12, 20], f_maxSuspicion: [60, 70, 80], f_reserveMonths: [0.5, 1, 2], f_attackFrom: [3, 5, 7], f_noSlow: [false, true],
  f_matchLowest2: [true, false], f_dismissAbove: [true, false],
  usePosture: [false, true], behindAt: [0.05, 0.1, 0.2], aheadAt: [0.05, 0.1, 0.2, 0.35],
  pb_reserveMonths: [0, 0.25, 0.5], pb_weakAt: [4, 99], pb_minChance: [0.5, 0.55, 0.6], pb_maxDens: [1, 2, 99],
  pa_reserveMonths: [1, 1.5, 2, 3], pa_weakAt: [-1, 1], pa_chestRatio: [0.5, 1],
};
type Genome = Record<string, any>;
export function toBot(g: Genome): Bot {
  const eco: any = {}, fight: any = { style: 'rival', townTargets: false, trustFloor: 40 };
  for (const [k2, v] of Object.entries(g)) {
    if (k2.startsWith('f_')) fight[k2.slice(2)] = v;
    else if (!k2.startsWith('pb_') && !k2.startsWith('pa_') && !['usePosture', 'behindAt', 'aheadAt'].includes(k2)) eco[k2] = v;
  }
  if (g.usePosture) eco.posture = {
    behindAt: g.behindAt, aheadAt: g.aheadAt,
    behind: { reserveMonths: g.pb_reserveMonths, maxDens: g.pb_maxDens, fight: { weakAt: g.pb_weakAt, minChance: g.pb_minChance } },
    ahead: { reserveMonths: g.pa_reserveMonths, fight: { weakAt: g.pa_weakAt, chestRatio: g.pa_chestRatio } },
  };
  return { eco, fight };
}
const rand = (): Genome => Object.fromEntries(Object.entries(G).map(([k2, v]) => [k2, pick(v)]));
const mutate = (g: Genome): Genome => { const c = { ...g }; const m = 1 + Math.floor(rng.next() * 3); for (let i = 0; i < m; i++) { const k2 = pick(Object.keys(G)); c[k2] = pick(G[k2]); } return c; };
const cross = (a: Genome, b: Genome): Genome => Object.fromEntries(Object.keys(G).map((k2) => [k2, (rng.next() < 0.5 ? a : b)[k2]]));
const POP = +(process.env.POP ?? 100), GENS = +(process.env.GENS ?? 12), KIDS = +(process.env.KIDS ?? 36), KEEP = +(process.env.KEEP ?? 16);
const N0 = +(process.env.N0 ?? 30), N1 = +(process.env.N1 ?? 60);
type Ind = { g: Genome; f: number; wins: Record<string, number>; bust: number; fights: number; rAtt: number };
const FIGHTW = +(process.env.FIGHTW ?? 0), FIGHTT = +(process.env.FIGHTT ?? 1);
function ev(g: Genome, n: number, seed0: number): Ind {
  const rb = toBot(g); const wins: Record<string, number> = {}; let bust = 0, fights = 0, rAtt = 0;
  for (const [name, pb] of Object.entries(PANEL)) { const r = stat(botGames(data, n, pb, seed0, undefined, rb)); wins[name] = 1 - r.win; bust += r.bustR; fights += r.fights; rAtt += r.rAtt; }
  const v = Object.values(wins); const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return { g, wins, bust: bust / v.length, fights: fights / v.length, rAtt: rAtt / v.length, f: 0.5 * mean + 0.5 * Math.min(...v) - 3 * bust / v.length - FIGHTW * Math.max(0, FIGHTT - rAtt / v.length) };
}
const popFile = `/tmp/hr_${tag}_pop.json`, t0 = Date.now(), BUDGET = +(process.env.BUDGET ?? 150) * 1000;
let pop: Ind[] = [], gen = 0;
if (existsSync(popFile)) { const j = JSON.parse(readFileSync(popFile, 'utf8')); pop = j.pop; gen = j.gen; for (let i = 0; i < gen * 997; i++) rng.next(); }
else { for (let i = 0; i < POP; i++) pop.push(ev(rand(), N0, 1)); pop.sort((a, b) => b.f - a.f); pop = pop.slice(0, KEEP); writeFileSync(popFile, JSON.stringify({ gen, pop })); }
const show = (p: Ind) => `f ${p.f.toFixed(3)} [${Object.entries(p.wins).map(([a, b]) => `${a} ${(b * 100).toFixed(0)}`).join(' ')}] bust ${(p.bust * 100).toFixed(1)}% fights ${p.fights.toFixed(1)} (rival starts ${(p.rAtt ?? 0).toFixed(1)})`;
if (process.env.FINAL) {
  const fin = pop.slice(0, 6).map((p) => ev(p.g, 400, 500001)).sort((a, b) => b.f - a.f);
  writeFileSync(`/tmp/hr_${tag}.jsonl`, fin.map((p) => JSON.stringify({ ...p, bot: toBot(p.g) })).join('\n') + '\n');
  console.log(tag, 'held-out rival win % vs panel:\n  ' + fin.slice(0, 3).map(show).join('\n  '));
} else {
  let perGen = 70000;
  while (gen < GENS && Date.now() - t0 + perGen < BUDGET) {
    const g0 = Date.now(), seed0 = 10000 * (gen + 1) + 1, kids: Genome[] = [];
    for (let i = 0; i < KIDS; i++) kids.push(rng.next() < 0.3 ? mutate(cross(pick(pop).g, pick(pop).g)) : mutate(pick(pop).g));
    pop = [...pop.map((p) => ev(p.g, N1, seed0)), ...kids.map((g) => ev(g, N1, seed0))].sort((a, b) => b.f - a.f).slice(0, KEEP);
    gen++; writeFileSync(popFile, JSON.stringify({ gen, pop })); perGen = Date.now() - g0;
  }
  console.log(`${tag} gen ${gen}/${GENS} ${show(pop[0])}`);
}
