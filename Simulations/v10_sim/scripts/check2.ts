import fs from 'fs';
import { makeData, playGame } from './lib';
import plans from '../docs/test-plans.json';
import { BUSINESS_IDS } from '../src/data';
import { buildAction, buyBlockAction, bribeAction, setFeeLevelAction, endMonth, newGame, netWorth, type ActionResult, type GameState } from '../src/engine';
import { normalTestTown, firstFree, firstOwnedEmpty } from '../src/engine/testSupport';
const d = makeData();
const ts = JSON.parse(fs.readFileSync('/tmp/ts_mirror.json','utf8'));
let diff = 0;
for (const g of ts) { const r = playGame(g.seed, d); if (Math.abs(r.nw.player-g.p)>1e-6 || Math.abs(r.nw.rival-g.r)>1e-6) diff++; }
console.log('seeds differing from shipped engine:', diff, 'of', ts.length);
const must = (r: ActionResult) => { if (!r.ok) throw new Error(r.error); return r.state; };
const hire = { hireMissing: true };
for (const name of ['honest','greedy'] as const) {
  let s: GameState = newGame({ seed: 1, data: d, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });
  for (const pm of (plans as any)[name]) {
    s = must(setFeeLevelAction(s,'player',pm.feeLevel,d));
    for (let i=0;i<pm.buyVillage;i++) s=must(buyBlockAction(s,'player',firstFree(s,'R'),d,hire));
    for (let i=0;i<pm.buyShop;i++) s=must(buyBlockAction(s,'player',firstFree(s,'SHO'),d,hire));
    for (let i=0;i<pm.buyEmptySpace;i++) s=must(buyBlockAction(s,'player',firstFree(s,'LOT'),d,hire));
    for (const t of BUSINESS_IDS) for (let i=0;i<pm.build[t];i++) s=must(buildAction(s,'player',firstOwnedEmpty(s,'player'),t,d,hire));
    for (let i=0;i<pm.bribe;i++) s=must(bribeAction(s,'player',d));
    s = endMonth(s,d);
  }
  console.log(name, Math.round(netWorth(s.families.player)));
}
