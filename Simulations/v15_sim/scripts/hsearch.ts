// v13: evolutionary search for the strongest fixed-style bot vs the rival.
// Usage: hsearch.ts <tag> <rngseed> [patch json]   env: POP, GENS, KIDS, N0, N1, OBJ=win|margin|rivnw
import { appendFileSync } from 'fs';
import { fightData, botGames, stat, type Bot } from './hlib';
import { createRng } from '../src/engine';
const [tag, seedS, patchS, cfgS] = process.argv.slice(2);
const data = fightData(JSON.parse(cfgS ?? '{}'), JSON.parse(patchS ?? '{}'));
const rng = createRng(Number(seedS ?? 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(rng.next() * xs.length)];
const ECO: Record<string, any[]> = {
  reserveMode: ['months', 'safe'], reserveMonths: [0, 0.25, 0.5, 0.75, 1, 1.5, 2],
  bribeAt: [50, 60, 70, 80, 90, 999], fees: ['rival', 'L', 'M', 'H'], feeHighAt: [80, 90, 95, 101], feeLowAt: [50, 70, 80, 90],
  buildPick: ['income', 'noGambling'], maxDens: [0, 1, 2, 99], maxVenues: [1, 2, 4, 99],
  minBuildIncome: [0, 900, 1600, 3600], minBuildIncomeUntil: [0, 3, 5, 8, 12],
  buyZones: ['all', 'emptyOnly', 'emptyThenShops', 'villagesFirst', 'shopsFirst'], buyPerMonth: [1, 2, 3, 99],
  buyFirst: [false, true], buildBeforeBuy: [false, true], convert: [true, false], convertMinGain: [1.3, 1.5, 2, 3],
  convertMinMonths: [3, 4, 5], convertWhen: ['beforeBuy', 'afterBuy'], skipGamblingBelowTrust: [0, 40, 60], buildMinMonths: [2, 3, 4, 5],
  endgameFees: [false, true], patience: [0, 1, 2, 3], saveBlocksBuy: [false, true], densFrom: [0, 6, 10],
};
const FIGHT: Record<string, any[]> = {
  style: ['peaceful', 'guarded', 'raider', 'adaptive'], keepFree: [0, 1, 2, 3, 4, 6, 8, 12, 16, 20],
  minChance: [0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8], minEdge: [0, 0.5, 1, 1.5, 2], minSwing: [0, 4000, 8000, 12000],
  maxFighters: [8, 12, 20, 30], maxSuspicion: [60, 70, 80, 90, 150], trustFloor: [10, 25, 40, 60], reserveMonths: [0, 0.5, 1, 2],
  attackFrom: [3, 5, 7, 9, 11], noSlow: [false, true], townTargets: [false, true], dismissAbove: [false, true], endgameDismiss: [false, true],
  matchMax: [3, 5, 8, 12], weakAt: [0, 1, 2, 4], strikeBackChance: [0.4, 0.5, 0.6], matchLowest2: [false, true],
};
const rand = (): Bot => ({ eco: Object.fromEntries(Object.entries(ECO).map(([k2, v]) => [k2, pick(v)])), fight: Object.fromEntries(Object.entries(FIGHT).map(([k2, v]) => [k2, pick(v)])) });
function mutate(b: Bot): Bot {
  const c: Bot = { eco: { ...b.eco }, fight: { ...b.fight } };
  const m = 1 + Math.floor(rng.next() * 3);
  for (let i = 0; i < m; i++) {
    if (rng.next() < 0.55) { const k2 = pick(Object.keys(ECO)); (c.eco as any)[k2] = pick(ECO[k2]); }
    else { const k2 = pick(Object.keys(FIGHT)); (c.fight as any)[k2] = pick(FIGHT[k2]); }
  }
  return c;
}
const cross = (a: Bot, b: Bot): Bot => ({ eco: Object.fromEntries(Object.keys(ECO).map((k2) => [k2, (rng.next() < 0.5 ? a : b).eco[k2 as keyof Bot['eco']]])), fight: Object.fromEntries(Object.keys(FIGHT).map((k2) => [k2, (rng.next() < 0.5 ? a : b).fight[k2 as keyof Bot['fight']]])) } as Bot);
const POP = +(process.env.POP ?? 200), GENS = +(process.env.GENS ?? 8), KIDS = +(process.env.KIDS ?? 100), KEEP = +(process.env.KEEP ?? 25);
const N0 = +(process.env.N0 ?? 80), N1 = +(process.env.N1 ?? 200), OBJ = process.env.OBJ ?? 'win';
const MAXATT = +(process.env.MAXATT ?? 99), MINATT = +(process.env.MINATT ?? 0);
const fit = (r: ReturnType<typeof stat>) => (r.pAtt > MAXATT ? -9 : 0) + (r.pAtt < MINATT ? -2 + r.pAtt / 10 : 0) + (r.densP < +(process.env.MINDENS ?? 0) ? -2 + r.densP / 10 : 0) + (OBJ === 'win' ? r.win - 2 * r.bustP : OBJ === 'margin' ? r.margin / 1e5 : -r.nwR / 1e5 - (1 - r.win) * 5 - r.bustP * 20);
type Ind = { bot: Bot; r: ReturnType<typeof stat>; f: number };
const ev = (bot: Bot, n: number, seed0: number): Ind => { const r = stat(botGames(data, n, bot, seed0)); return { bot, r, f: fit(r) }; };
import { existsSync, readFileSync, writeFileSync } from 'fs';
// Resumable (each shell call is short): population is saved after every generation.
const out = `/tmp/hs_${tag}.jsonl`, popFile = `/tmp/hs_${tag}_pop.json`;
const t0 = Date.now(), BUDGET = +(process.env.BUDGET ?? 150) * 1000;
let pop: Ind[] = [], gen = 0;
if (existsSync(popFile)) { const j = JSON.parse(readFileSync(popFile, 'utf8')); pop = j.pop; gen = j.gen; for (let i = 0; i < gen * 1000; i++) rng.next(); }
else {
  for (let i = 0; i < POP; i++) pop.push(ev(rand(), N0, 1));
  pop.sort((a, b) => b.f - a.f); pop = pop.slice(0, KEEP);
  writeFileSync(popFile, JSON.stringify({ gen, pop }));
}
if (process.env.FINAL) {
  const fin = pop.slice(0, 8).map((p) => ev(p.bot, 1000, 500001)).sort((a, b) => b.f - a.f);
  writeFileSync(out, fin.map((p) => JSON.stringify(p)).join('\n') + '\n');
  console.log(tag, 'held-out:', fin.slice(0, 4).map((p) => `win ${p.r.win.toFixed(3)} att ${p.r.pAtt.toFixed(2)} bust ${p.r.bustP.toFixed(3)}`).join(' | '));
} else {
  let perGen = 60000;
  while (gen < GENS && Date.now() - t0 + perGen < BUDGET) {
    const g0 = Date.now();
    const seed0 = 10000 * (gen + 1) + 1; // fresh seeds every generation: survivors are re-tested, luck doesn't stick
    const kids: Bot[] = [];
    for (let i = 0; i < KIDS; i++) kids.push(rng.next() < 0.3 ? mutate(cross(pick(pop).bot, pick(pop).bot)) : mutate(pick(pop).bot));
    pop = [...pop.map((p) => ev(p.bot, N1, seed0)), ...kids.map((b) => ev(b, N1, seed0))].sort((a, b) => b.f - a.f).slice(0, KEEP);
    gen++; writeFileSync(popFile, JSON.stringify({ gen, pop })); perGen = Date.now() - g0;
  }
  console.log(`${tag} gen ${gen}/${GENS} best ${pop[0].f.toFixed(3)} win ${pop[0].r.win.toFixed(3)} att ${pop[0].r.pAtt.toFixed(2)} · 5th ${pop[4].f.toFixed(3)}`);
}
