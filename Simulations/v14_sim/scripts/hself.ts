// v13: self-play ladder under a rule variant. Each round evolves the best counter-style to the current champion;
// the winner becomes the next champion. Then measures the variant with the last champions (mirror fairness, pacing, fights).
// Usage: hself.ts <tag> '<patch json>' [rounds]   Resumable: /tmp/self_<tag>.json
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { createRng } from '../src/engine';
const [tag, patchS, roundsS] = process.argv.slice(2);
const ROUNDS = +(roundsS ?? 3);
const data = fightData({}, JSON.parse(patchS ?? '{}'));
const file = `/tmp/self_${tag}.json`;
const R: Record<string, Bot> = JSON.parse(readFileSync('results/rivals.json', 'utf8'));
const ECO: Record<string, any[]> = {
  reserveMode: ['months', 'safe'], reserveMonths: [0, 0.25, 0.5, 0.75, 1, 1.5, 2], bribeAt: [60, 70, 80, 90, 999], fees: ['rival', 'L', 'M'], feeHighAt: [85, 95, 101], feeLowAt: [50, 70, 80],
  buildPick: ['income', 'noGambling'], maxDens: [0, 1, 2, 99], maxVenues: [1, 2, 4, 99], densFrom: [0, 6, 10], patience: [0, 1, 2, 3], saveBlocksBuy: [false, true],
  buyZones: ['all', 'emptyThenShops'], buyPerMonth: [1, 2, 3, 99], buyFirst: [false, true], buildBeforeBuy: [false, true], convert: [true], convertMinGain: [1.3, 1.5, 2, 3],
  convertMinMonths: [3, 4, 5], convertWhen: ['beforeBuy', 'afterBuy'], skipGamblingBelowTrust: [0, 40, 60], buildMinMonths: [2, 3, 4, 5], endgameFees: [false, true],
};
const FIGHT: Record<string, any[]> = {
  style: ['guarded', 'raider', 'adaptive', 'rival'], keepFree: [0, 1, 2, 3, 4, 6], minChance: [0.5, 0.55, 0.6, 0.65, 0.7], minEdge: [0.5, 1, 1.5, 2], minSwing: [0, 4000, 8000],
  maxFighters: [8, 12, 20], maxSuspicion: [60, 70, 80, 90], trustFloor: [25, 40], reserveMonths: [0, 0.5, 1, 2], attackFrom: [3, 5, 7, 9], noSlow: [false, true],
  dismissAbove: [false, true], matchMax: [3, 5, 8], weakAt: [1, 2, 4, 99], strikeBackChance: [0.45, 0.5, 0.6], matchLowest2: [false, true], chestRatio: [0.5, 0.75, 1], baseChest: [1, 2, 3], chestAfterHit: [0, 3, 5],
};
type St = { round: number; gen: number; champs: Bot[]; pop: { bot: Bot; f: number }[]; hist: string[] };
let st: St = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { round: 0, gen: -1, champs: [R.r2], pop: [], hist: [] };
const rng = createRng(1234 + st.round * 100 + st.gen * 7 + tag.length);
const pick = <T,>(xs: T[]): T => xs[Math.floor(rng.next() * xs.length)];
const rand = (): Bot => ({ eco: Object.fromEntries(Object.entries(ECO).map(([a, v]) => [a, pick(v)])), fight: { townTargets: false, ...Object.fromEntries(Object.entries(FIGHT).map(([a, v]) => [a, pick(v)])) } });
const mutate = (b: Bot): Bot => { const c: Bot = { eco: { ...b.eco }, fight: { ...b.fight } }; const m = 1 + Math.floor(rng.next() * 3); for (let i = 0; i < m; i++) { if (rng.next() < 0.6) { const a = pick(Object.keys(ECO)); (c.eco as any)[a] = pick(ECO[a]); } else { const a = pick(Object.keys(FIGHT)); (c.fight as any)[a] = pick(FIGHT[a]); } } return c; };
process.env.RNOISE = '1';
const ev = (bot: Bot, n: number, seed0: number) => { const ch = st.champs[st.champs.length - 1]; const r = stat(botGames(data, n, bot, seed0, undefined, ch)); return { bot, f: r.win - 2 * r.bustP }; };
const t0 = Date.now(), BUDGET = +(process.env.BUDGET ?? 150) * 1000, GENS = 4;
const save = () => writeFileSync(file, JSON.stringify(st));
let per = 25000;
while (st.round < ROUNDS && Date.now() - t0 + per < BUDGET) {
  const g0 = Date.now();
  if (st.gen < 0) { st.pop = []; for (let i = 0; i < 70; i++) st.pop.push(ev(rand(), 60, 1 + st.round * 777)); st.pop.push(ev(st.champs[st.champs.length - 1], 60, 1 + st.round * 777)); st.pop.sort((a, b) => b.f - a.f); st.pop = st.pop.slice(0, 14); st.gen = 0; }
  else if (st.gen < GENS) { const seed0 = 20000 * (st.gen + 1) + st.round * 777; const kids = Array.from({ length: 36 }, () => mutate(pick(st.pop).bot)); st.pop = [...st.pop.map((p) => ev(p.bot, 120, seed0)), ...kids.map((b) => ev(b, 120, seed0))].sort((a, b) => b.f - a.f).slice(0, 14); st.gen++; }
  else { const fin = st.pop.slice(0, 4).map((p) => ev(p.bot, 400, 800001)).sort((a, b) => b.f - a.f); st.hist.push(`round ${st.round + 1}: best counter to the champion wins ${pc(fin[0].f)}`); st.champs.push(fin[0].bot); st.round++; st.gen = -1; }
  save(); per = Date.now() - g0;
}
if (st.round < ROUNDS) { console.log(`${tag}: round ${st.round + 1}/${ROUNDS} gen ${st.gen}/${GENS} (run again)`); process.exit(0); }
// ---- measure
process.env.PNOISE = '1';
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const C = st.champs[st.champs.length - 1], C1 = st.champs[st.champs.length - 2];
const out = [`=== ${tag} ${patchS}`, '  ' + st.hist.join(' · ')];
const meas = (name: string, p: Bot, r: Bot, d = data, n = 500) => {
  const gs = botGames(d, n, p, 910001, undefined, r); const s = stat(gs);
  const m90 = avg(gs.map((g) => { const i = g.ownedShare.findIndex((x) => x >= 0.9); return i < 0 ? 19 : i + 1; }));
  const lead6 = gs.filter((g) => (g.nwByMonth.player[5] > g.nwByMonth.rival[5]) === (g.winner === 'player')).length / n;
  const fm = gs.filter((g) => g.winner === g.first).length / n;
  const first = (b: string) => avg(gs.flatMap((g) => [g.builds.player[b] ?? 0, g.builds.rival[b] ?? 0]));
  out.push(`  ${name.padEnd(30)} first mover wins ${pc(fm)} · player ${pc(s.win)} · fights ${s.fights.toFixed(2)} · police ${((s.policeP + s.policeR) / 2).toFixed(2)} · bust ${pc(s.bustP + s.bustR)} · NW ${k((s.nwP + s.nwR) / 2)} · town 90% month ${m90.toFixed(1)} · month-6 leader wins ${pc(lead6)} · builds/family stall ${first('stall').toFixed(1)} rest ${first('rest').toFixed(1)} bar ${first('bar').toFixed(1)} venue ${first('ent').toFixed(1)} den ${first('gam').toFixed(1)}`);
};
meas('champion mirror', C, C);
meas('champion vs previous champion', C, C1);
const base = JSON.parse(patchS ?? '{}'); const sc = base['start.cash'] ?? 12000;
for (const d of [0, 400, 1200, 2000]) { const dd = fightData({}, { ...base, 'turnOrder.firstMoverStartCash': sc - d }); meas(`mirror, first mover −¥${d}`, C, C, dd, 400); }
meas('mirror, alternate first, equal cash', C, C, fightData({}, { ...base, 'turnOrder.firstMoverStartCash': sc, 'turnOrder.alternate': true }), 400);
const ft: Record<string, Bot> = { 'first-timer A': { eco: {}, fight: { style: 'peaceful' } as any }, 'first-timer D': { eco: { buildPick: 'noGambling' }, fight: { style: 'guarded', keepFree: 2 } as any } };
for (const [n, b] of Object.entries(ft)) { const s = stat(botGames(data, 300, b, 910001, undefined, C)); out.push(`  ${n} vs champion: player ${pc(s.win)}`); }
writeFileSync(`results/self_${tag}.json`, JSON.stringify({ patch: base, champs: st.champs, hist: st.hist }, null, 1));
console.log(out.join('\n'));
