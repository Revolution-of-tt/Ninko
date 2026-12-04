// E3: random sweep, 18 months, all 4 rules on, mirror matches with NO head start (equal cash),
// so "firstWin" here = the raw first-mover edge before the head start is tuned.
import fs from 'fs';
import { createRng } from '../src/engine';
import { makeData, run } from './lib';
const [, , worker, count, out, gamesArg] = process.argv;
const rng = createRng(1000 + Number(worker));
const u = (a: number, b: number) => a + (b - a) * rng.next();
const pick = <T,>(xs: T[]) => xs[rng.int(xs.length)];
const games = Number(gamesArg ?? 200);
for (let i = 0; i < Number(count); i++) {
  const cash = Math.round(u(8000, 20000) / 500) * 500;
  const p: Record<string, unknown> = {
    'game.months': 18,
    'v10.sell': true, 'v10.convert': true, 'v10.rivalConvert': true, 'v10.noGuardEmpty': true, 'v10.staffOnOpen': true,
    'start.cash': cash, 'turnOrder.firstMoverStartCash': cash,
    'zone.LOT.price': Math.round(u(800, 2500) / 50) * 50,
    'zone.R.price': Math.round(u(1200, 3500) / 50) * 50,
    'zone.SHO.price': Math.round(u(3000, 8000) / 100) * 100,
    'land.priceRisePerBlockSold': +u(0.03, 0.12).toFixed(3),
    'land.valueGrowthPerMonth': pick([0.01, 0.015, 0.02]),
    'v10.demolishFeeShare': pick([0, 0.25, 0.5]),
    'v10.demolishMonths': pick([0, 1]),
    'biz.gam.buildCost': Math.round(u(8000, 14000) / 500) * 500,
    'biz.ent.buildCost': Math.round(u(6000, 9000) / 500) * 500,
    'biz.gam.buildMonths': pick([1, 2]),
    'v10.rivalConvertMinGain': pick([1.5, 2, 3]),
  };
  const r = run(makeData(p), games, {}, 1 + i * 0);
  fs.appendFileSync(out, JSON.stringify({ p, r }) + '\n');
}
