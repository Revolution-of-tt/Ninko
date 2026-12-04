// Replays the sheet's Honest/Greedy plans in the engine (solo economy, expected demand, normal spaces,
// auto-hire, staff businesses as soon as they're ready) and compares every month with the sheet.
import fs from 'fs';
import { makeData } from './lib';
import { BUSINESS_IDS } from '../src/data';
import { buildAction, buyBlockAction, bribeAction, setFeeLevelAction, endMonth, newGame, type ActionResult, type GameState } from '../src/engine';
import { staffAction } from '../src/engine/actions';
import { isReady } from '../src/engine/blockRules';
import { marketValue } from '../src/engine/orders';
import { normalTestTown, firstFree, firstOwnedEmpty } from '../src/engine/testSupport';
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const plans = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const d = process.argv[4] ? makeData({}, JSON.parse(fs.readFileSync(process.argv[4],'utf8'))) : makeData(cfg);
const must = (r: ActionResult, what: string) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.state; };
const hire = { hireMissing: true };
let worst = 0;
for (const name of ['honest', 'greedy']) {
  let s: GameState = newGame({ seed: 1, data: d, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });
  for (const pm of plans[name]) {
    const staffAll = (x: GameState) => { for (const b of x.town.blocks) if (b.owner === 'player' && b.business && !b.business.staffed && isReady(b, x.month, d)) x = must(staffAction(x, 'player', b.id, d, hire), `m${pm.month} staff`); return x; };
    s = staffAll(s);
    s = must(setFeeLevelAction(s, 'player', pm.feeLevel, d), `m${pm.month} fee`);
    for (let i = 0; i < pm.buyVillage; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'R'), d, hire), `m${pm.month} buy village`);
    for (let i = 0; i < pm.buyShop; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'SHO'), d, hire), `m${pm.month} buy shop`);
    for (let i = 0; i < pm.buyEmptySpace; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'LOT'), d, hire), `m${pm.month} buy space`);
    for (const t of BUSINESS_IDS) for (let i = 0; i < pm.build[t]; i++) s = must(buildAction(s, 'player', firstOwnedEmpty(s, 'player'), t, d, hire), `m${pm.month} build ${t}`);
    for (let i = 0; i < pm.bribe; i++) s = must(bribeAction(s, 'player', d), `m${pm.month} bribe`);
    s = endMonth(s, d);
    const rep = s.lastReports!.player;
    let adj = 0;
    for (const b of s.town.blocks) if (b.owner === 'player' && b.zone === 'LOT' && b.bookValue !== undefined) adj += marketValue(s, b.id, d) - b.bookValue;
    const got = { cash: rep.cashAfter, netWorth: rep.netWorth + adj, trust: rep.trustAfter, suspicion: rep.suspicionAfter, gangMembers: rep.gangMembers };
    const e = pm.expected; const diffs: string[] = [];
    if (e.raid !== undefined && e.raid !== (rep.raid !== null)) diffs.push(`raid ${rep.raid !== null} vs sheet ${e.raid}`);
    for (const k of (Object.keys(e) as (keyof typeof e)[]).filter((k) => k !== "raid")) {
      const allowed = Math.max(Math.abs(e[k]) * 0.01, 0.01); const dlt = Math.abs((got as any)[k] - e[k]);
      worst = Math.max(worst, dlt / Math.max(Math.abs(e[k]), 1));
      if (dlt > allowed) diffs.push(`${k} ${(got as any)[k].toFixed(1)} vs sheet ${e[k]}`);
    }
    console.log(`${name} m${pm.month}: ${diffs.length ? 'DIFF ' + diffs.join(', ') : 'ok'}${rep.raid ? ' (raid: ' + rep.raid.type + ')' : ''}`);
  }
  console.log(`${name} final Net Worth (market): ${Math.round(s.history.player.at(-1)!.netWorth)} book · over=${s.over} lost=${s.families.player.lost}`);
}
console.log('largest relative difference', (worst * 100).toFixed(3) + '%');
