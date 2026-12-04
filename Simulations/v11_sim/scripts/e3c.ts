import fs from 'fs';
import { makeData, run } from './lib';
const [, , worker, out] = process.argv;
const BASE = { 'game.months': 18, 'v10.sell': true, 'v10.convert': true, 'v10.rivalConvert': true, 'v10.noGuardEmpty': true, 'v10.staffOnOpen': true, 'v10.demolishFeeShare': 0.25, 'v10.demolishMonths': 0 };
let i = 0;
for (const boom of [0.08, 0.09, 0.10, 0.11])
  for (const lot of [1250, 1500, 1750, 2000])
    for (const cash of [11000, 12000, 13000, 14000]) {
      if (i++ % 2 !== Number(worker) - 1) continue;
      const p = { ...BASE, 'land.priceRisePerBlockSold': boom, 'zone.LOT.price': lot, 'start.cash': cash, 'turnOrder.firstMoverStartCash': cash };
      const r = run(makeData(p), 500, {}, 5001);
      fs.appendFileSync(out, JSON.stringify({ p, r }) + '\n');
    }
