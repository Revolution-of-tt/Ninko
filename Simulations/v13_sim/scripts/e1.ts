import { makeData, run, pct, fmt, yen, type Patch } from './lib';
const N = Number(process.argv[2] ?? 1000);
const SELL = { 'v10.sell': true, 'v10.sellAgentFee': 0.03, 'v10.sellMarketDrop': 0.05 };
const CONV = { 'v10.convert': true, 'v10.rivalConvert': true, 'v10.demolishFeeShare': 0, 'v10.demolishMonths': 0 };
const NOG = { 'v10.noGuardEmpty': true };
const STAFF = { 'v10.staffOnOpen': true };
const ALL = { ...SELL, ...CONV, ...NOG, ...STAFF };
const rows: [string, Patch][] = [
  ['v9 (12 months)', {}],
  ['+ sell (rival never sells)', SELL],
  ['+ convert (rival converts)', CONV],
  ['+ no guard on empty land', NOG],
  ['+ staff on opening', STAFF],
  ['all 4 rules, 12 months', ALL],
  ['v9 numbers, 18 months', { 'game.months': 18 }],
  ['all 4 rules, 18 months', { ...ALL, 'game.months': 18 }],
];
console.log('| Setup | First mover wins | Town fills (month) | Never fills | Avg Net Worth | Dens / family | Venues / family | Converts / family | Bought / family | Games with a loss |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const [name, patch] of rows) {
  const r = run(makeData(patch), N);
  console.log(`| ${name} | ${pct(r.firstWin)} | ${fmt(r.fillMonth)} | ${pct(1 - r.filledShare)} | ${yen((r.nwFirst + r.nwSecond) / 2)} | ${fmt(r.densPerFamily, 2)} | ${fmt(r.venuesPerFamily, 2)} | ${fmt(r.convertsPerFamily, 2)} | ${fmt(r.boughtPerFamily)} | ${pct(r.lossShare)} |`);
}
