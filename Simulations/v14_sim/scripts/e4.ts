// E4: strategy matrix (each strategy plays the 'player' side vs the rival's rules) + exploit hunt.
import { makeData, run, profile, pct, yen, fmt, type Patch } from './lib';
import type { Profile } from '../src/engine/rival';
import { newGame, endMonth, buyBlockAction, type GameState } from '../src/engine';
import { sellAction, convertAction } from '../src/engine/actions';
import { ruleBasedTurn } from '../src/engine/rival';
import fs from 'fs';
const cfg: Patch = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const N = Number(process.argv[3] ?? 1000);
const d = makeData(cfg);
const strategies: [string, Partial<Profile>][] = [
  ['Rival rules (mirror)', {}],
  ['Max 1 den', { maxDens: 1 }],
  ['Max 2 dens', { maxDens: 2 }],
  ['Max 3 dens', { maxDens: 3 }],
  ['No converting', { convert: false }],
  ['Converter (stalls first, upgrade later)', { buildPick: 'stallFirst', convert: true, convertMinGain: 1.5, convertWhen: 'afterBuy' }],
  ['Speculator (holds 3 spaces, sells at +25%)', { holdUnbuilt: 3, sellAtGain: 1.25, sellAllLastMonth: true }],
  ['Last-month land sell-off', { sellAllLastMonth: true }],
  ['Last-month sell-off incl. built blocks', { sellAllLastMonth: true, sellBuiltLastMonth: true }],
  ['Sells land at 3x to fund building', { sellAtGain: 3 }],
  ['Slow buyer (1 block/month)', { buyPerMonth: 1 }],
  ['Smart builder (no late builds)', { buildMinMonths: 4 }],
  ['Honest (Low fees, no dens) vs new rival', { fees: 'L', buildPick: 'noGambling' }],
  ['Low fees always', { fees: 'L' }],
  ['Mid fees always (old rival habit)', { fees: 'M' }],
  ['Gambler (reserve 1 month, dens first)', { reserveMonths: 1 }],
];
console.log('| Strategy (player) vs rival | Player wins | Player Net Worth | Rival Net Worth | Player bankrupt/lost | Dens | Sales |');
console.log('|---|---|---|---|---|---|---|');
for (const [name, change] of strategies) {
  const r = run(d, N, { player: profile(d, change) });
  console.log(`| ${name} | ${pct(r.playerWin)} | ${yen(r.nwPlayer)} | ${yen(r.nwRival)} | ${pct(r.playerLossShare)} | ${fmt(r.densPerFamily,2)} | ${fmt(r.salesPlayer,1)} |`);
}
// Exploit hunt: from mid-game states, try one-month loops that end with the same ownership.
let worst = -Infinity, tries = 0;
for (let seed = 1; seed <= 60; seed++) {
  let s: GameState = newGame({ seed, data: d });
  for (let m = 1; m < 8 && !s.over; m++) { s = ruleBasedTurn(s, 'player', d); s = endMonth(s, d); }
  if (s.over) continue;
  const free = s.town.blocks.filter((b) => b.owner === null && b.zone === 'LOT').map((b) => b.id);
  const c0 = s.families.player.cash;
  // buy k spaces then sell them all back (any order)
  for (let k = 1; k <= Math.min(4, free.length); k++) {
    let t = s; let okk = true;
    for (const id of free.slice(0, k)) { const r = buyBlockAction(t, 'player', id, d, { hireMissing: true }); if (!r.ok) { okk = false; break; } t = r.state; }
    if (!okk) continue;
    for (const id of free.slice(0, k).reverse()) { const r = sellAction(t, 'player', id, d); if (r.ok) t = r.state; }
    tries++; worst = Math.max(worst, t.families.player.cash - c0);
  }
  // convert there and back
  const biz = s.town.blocks.find((b) => b.owner === 'player' && b.business);
  if (biz) {
    const from = biz.business!.type; const to = from === 'stall' ? 'rest' : 'stall';
    const r1 = convertAction(s, 'player', biz.id, to, d, { hireMissing: true });
    if (r1.ok) { const r2 = convertAction(r1.state, 'player', biz.id, from, d, { hireMissing: true }); if (r2.ok) { tries++; worst = Math.max(worst, r2.state.families.player.cash - c0); } }
  }
}
console.log(`\nExploit hunt: ${tries} one-month loops tried; best cash change = ${yen(worst)} (must be ≤ 0)`);
