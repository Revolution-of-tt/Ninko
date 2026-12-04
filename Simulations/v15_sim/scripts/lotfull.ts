import fs from 'fs';
import { makeData } from './lib';
import { newGame, endMonthSteps, createRng, type GameState } from '../src/engine';
import { ruleBasedTurn, rivalProfile, profileOverride } from '../src/engine/rival';
const raw = JSON.parse(fs.readFileSync('/tmp/exp11.json', 'utf8'));
const V: Record<string, Record<string, unknown>> = { base: {}, a2d: { 'v10.zoneBoom': { R: 0.03, SHO: 0.03 }, 'v10.villageSuspicion': -1, 'v10.shopBusinessBonus': 0.05 } };
for (const k of ['base', 'a2d']) {
  const d = makeData(V[k], raw); const fills: number[] = []; const lot90: number[] = []; const priceAt: number[][] = [];
  for (let seed = 1; seed <= 400; seed++) {
    const rng = createRng(777000 + seed);
    for (const o of ['player', 'rival'] as const) { const b = rivalProfile(d); profileOverride[o] = { ...b, reserveMonths: b.reserveMonths - 0.5 + rng.next(), bribeAt: b.bribeAt - 5 + Math.floor(rng.next() * 11) }; }
    let s: GameState = newGame({ seed, data: d }); let f = 19, f90 = 19;
    while (!s.over) { s = ruleBasedTurn(s, 'player', d); const m = s.month; const st = endMonthSteps(s, d);
      const lots = st.beforeResults.town.blocks.filter((b) => b.zone === 'LOT'); const own = lots.filter((b) => b.owner).length;
      if (own === lots.length && f === 19) f = m; if (own >= 0.9 * lots.length && f90 === 19) f90 = m; s = st.after; }
    fills.push(f); lot90.push(f90);
  }
  delete profileOverride.player; delete profileOverride.rival;
  const avg = (x: number[]) => (x.reduce((a, b) => a + b, 0) / x.length).toFixed(1);
  console.log(k, 'Empty spaces 90% owned: month', avg(lot90), '· all owned: month', avg(fills), '(19 = never)');
}
