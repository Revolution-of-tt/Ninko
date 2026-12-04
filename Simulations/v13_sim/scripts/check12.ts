import fs from 'fs';
import { makeData, run, profile, pct, yen } from './lib';
import { validateGameData } from '../src/data';
import { newGame, endMonth, buyBlockAction, buildAction, paydayDue, type GameState } from '../src/engine';
import { sellAction, convertAction, staffAction } from '../src/engine/actions';
import { ruleBasedTurn } from '../src/engine/rival';
import { normalTestTown } from '../src/engine/testSupport';
const raw = JSON.parse(fs.readFileSync('/tmp/exp12.json', 'utf8'));
console.log('validator problems:', validateGameData(raw).length);
const d = makeData({}, raw);
// Shops bonus: open bar, then buy a shop → business income ×1.05
const rich = makeData({ 'start.cash': 90000, 'turnOrder.firstMoverStartCash': 90000 }, raw);
let s: GameState = newGame({ seed: 7, data: rich, town: normalTestTown(), soloEconomy: true, demandMode: 'expected' });
const lot = s.town.blocks.find((b) => b.zone === 'LOT' && !b.owner)!.id;
let r = buyBlockAction(s, 'player', lot, rich, { hireMissing: true }); s = (r as any).state;
r = buildAction(s, 'player', lot, 'stall', rich, { hireMissing: true }); s = (r as any).state;
const before = paydayDue(s, 'player', rich).income;
const shop = s.town.blocks.find((b) => b.zone === 'SHO' && !b.owner)!.id;
r = buyBlockAction(s, 'player', shop, rich, { hireMissing: true }); s = (r as any).state;
const after = paydayDue(s, 'player', rich).income;
console.log(`shops bonus: stall income part before ${before.toFixed(1)} → after buying a shop ${after.toFixed(1)} (expect +rent 900×trust + stall 400×0.05×trust)`);
// Exploit hunt (one-month loops) on v12 data
let worst = -Infinity, tries = 0;
for (let seed = 1; seed <= 60; seed++) {
  let t: GameState = newGame({ seed, data: d });
  for (let m = 1; m < 8 && !t.over; m++) { t = ruleBasedTurn(t, 'player', d); t = endMonth(t, d); }
  if (t.over) continue;
  const c0 = t.families.player.cash;
  const free = t.town.blocks.filter((b) => b.owner === null && b.zone === 'LOT').map((b) => b.id);
  for (let k = 1; k <= Math.min(4, free.length); k++) {
    let u = t; let ok = true;
    for (const id of free.slice(0, k)) { const x = buyBlockAction(u, 'player', id, d, { hireMissing: true }); if (!x.ok) { ok = false; break; } u = x.state; }
    if (!ok) continue;
    for (const id of free.slice(0, k).reverse()) { const x = sellAction(u, 'player', id, d); if (x.ok) u = x.state; }
    tries++; worst = Math.max(worst, u.families.player.cash - c0);
  }
}
console.log(`exploit hunt (same-type loops, sim rules without the R2 same-month fixes): ${tries} loops, best ${yen(worst)}`);
for (const [name, ch] of [['Rival plan (mirror)', {}], ['Villages first', { buyZones: 'villagesFirst' }], ['Never Village/Shops', { buyZones: 'emptyOnly' }], ['Gambler (reserve 1)', { reserveMonths: 1 }], ['Low fees always', { fees: 'L' }]] as const) {
  const q = run(d, 600, { player: profile(d, ch as any) });
  console.log(`${name}: wins ${pct(q.playerWin)} · NW ${yen(q.nwPlayer)} vs ${yen(q.nwRival)} · bankrupt ${pct(q.playerLossShare)}`);
}
