// v14 Step 2: "Tata v2" bot = the designer's S4 playtest style (Low fees, 2–4 dens, 3–15 free, bribes + restaurants
// to stay under 100 Suspicion, few attacks). Grid of candidates against chosen rival tiers (from the export).
// Usage: DATA=<export_v14>/game-data.json npx tsx scripts/htata.ts [N] [tiers e.g. 5,6] [grid|best]   · ONLY=<name substring>
import { writeFileSync, readFileSync } from 'fs';
import { fightData, botGames, stat, pc, k, type Bot } from './hlib';
import { RAW } from './flib';
const N = +(process.argv[2] ?? 100);
const TIERS = (process.argv[3] ?? '5,6').split(',').map(Number);
const MODE = process.argv[4] ?? 'grid';
process.env.PNOISE = '1'; process.env.RNOISE = '1';
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function tataV2(o: { free: number; dens: number; calm: number; attack: boolean; endHigh?: boolean; reserve?: number; venues?: number; bribeAt?: number }): Bot {
  return {
    eco: {
      reserveMode: 'safe', reserveMonths: o.reserve ?? 0.25, fees: 'L', endgameFees: !!o.endHigh,
      bribeAt: o.bribeAt ?? 85, bribeProjected: true, bribeMargin: 0, calmAt: o.calm || undefined,
      buildPick: 'income', maxDens: o.dens, densFrom: 6, maxVenues: o.venues ?? 2, skipGamblingBelowTrust: 40,
      buyZones: 'all', buyPerMonth: 99, convert: true, convertMinGain: 1.5, convertMinMonths: 4, convertWhen: 'beforeBuy',
      buildMinMonths: 3, patience: 0, saveBlocksBuy: false,
    } as any,
    fight: o.attack
      ? { style: 'raider', keepFree: o.free, minChance: 0.65, strikeBackChance: 0.5, maxSuspicion: 85, trustFloor: 40, minEdge: 1, maxFighters: 25, reserveMonths: 0.5, attackFrom: 3, noSlow: true }
      : { style: 'guarded', keepFree: o.free, strikeBackChance: 0.5, maxSuspicion: 85, trustFloor: 40, reserveMonths: 0.5 },
  };
}

const cands: Record<string, Bot> = {};
if (MODE === 'grid') {
  for (const free of [3, 6, 10]) for (const dens of [2, 3, 4]) for (const calm of [0, 85, 95]) for (const attack of [false, true])
    cands[`free${free} dens${dens} calm${calm || '-'} ${attack ? 'attack' : 'guard'}`] = tataV2({ free, dens, calm, attack });
} else {
  Object.assign(cands, JSON.parse(readFileSync(MODE, 'utf8')));
}
const rows: any[] = [];
for (const [name, b] of Object.entries(cands)) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) continue;
  const parts: string[] = []; const rec: any = { name };
  for (const tier of TIERS) {
    const t = RAW.rivalTiers.tiers.find((x: any) => x.tier === tier);
    const data = fightData({}, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash });
    const rb: Bot = { eco: t.eco, fight: t.fight ?? (RAW.fights.rival as any) };
    const gs = botGames(data, N, b, 900001, undefined, rb); const s = stat(gs);
    const e = (f: (x: any) => number) => avg(gs.map((g) => f(g.end!.player)));
    const er = (f: (x: any) => number) => avg(gs.map((g) => f(g.end!.rival)));
    const venues = avg(gs.map((g) => g.builds.player.ent ?? 0)), rests = avg(gs.map((g) => g.builds.player.rest ?? 0));
    const rShops = avg(gs.map((g) => g.zoneBuys.rival.SHO.length)), pShops = avg(gs.map((g) => g.zoneBuys.player.SHO.length));
    rec[`t${tier}`] = { win: s.win, nwP: s.nwP, nwR: s.nwR, dens: s.densP, venues, rests, pAtt: s.pAtt, rAtt: s.rAtt, police: s.policeP, bust: s.bustP,
      bribes: e((x) => x.bribes), gang: e((x) => x.gang), free: e((x) => x.free), trust: e((x) => x.trust), suspMax: e((x) => x.suspMax), rFree: er((x) => x.free), rShops, pShops };
    parts.push(`T${tier} ${pc(s.win).padStart(6)} NW ${k(s.nwP)}/${k(s.nwR)} dens ${s.densP.toFixed(1)} ven ${venues.toFixed(1)} rest ${rests.toFixed(1)} att P${s.pAtt.toFixed(1)}/R${s.rAtt.toFixed(1)} police ${s.policeP.toFixed(2)} bribes ${e((x) => x.bribes).toFixed(1)} gang ${e((x) => x.gang).toFixed(0)} free ${e((x) => x.free).toFixed(1)} trust ${e((x) => x.trust).toFixed(0)} bust ${pc(s.bustP)} | shops P${pShops.toFixed(1)}/R${rShops.toFixed(1)}`);
  }
  rows.push(rec);
  console.log(`${name.padEnd(34)} ${parts.join('  ||  ')}`);
}
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(rows, null, 1));
