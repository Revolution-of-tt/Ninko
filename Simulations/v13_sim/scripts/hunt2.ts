// Broader one-month exploit hunt on v12 data with the R2 fixes: random move sequences that end with
// the same owned set of blocks and businesses; cash must never rise.
import fs from 'fs';
import { makeData, yen } from './lib';
import { newGame, endMonth, buyBlockAction, buildAction, createRng, type GameState } from '../src/engine';
import { sellAction, convertAction } from '../src/engine/actions';
import { ruleBasedTurn } from '../src/engine/rival';
const d = makeData({}, JSON.parse(fs.readFileSync('/tmp/exp12.json', 'utf8')));
let worst = -Infinity, n = 0;
const key = (s: GameState) => s.town.blocks.filter((b) => b.owner === 'player').map((b) => b.id + (b.business?.type ?? '')).join(',');
for (let seed = 1; seed <= 80; seed++) {
  let t: GameState = newGame({ seed, data: d });
  for (let m = 1; m < 6 + (seed % 6) && !t.over; m++) { t = ruleBasedTurn(t, 'player', d); t = endMonth(t, d); }
  if (t.over) continue;
  const k0 = key(t), c0 = t.families.player.cash;
  const rng = createRng(seed * 31);
  for (let trial = 0; trial < 300; trial++) {
    let u = t;
    for (let step = 0; step < 8; step++) {
      const mine = u.town.blocks.filter((b) => b.owner === 'player' && b.zone === 'LOT');
      const free = u.town.blocks.filter((b) => b.owner === null && ['LOT', 'R', 'SHO'].includes(b.zone));
      const pick = <T,>(x: T[]) => x[rng.int(x.length)];
      const c = rng.int(4); let res;
      if (c === 0 && free.length) res = buyBlockAction(u, 'player', pick(free).id, d, { hireMissing: true });
      else if (c === 1 && mine.length) res = sellAction(u, 'player', pick(mine).id, d);
      else if (c === 2 && mine.length) res = buildAction(u, 'player', pick(mine).id, pick(['stall', 'rest', 'bar'] as const), d, { hireMissing: true });
      else if (c === 3 && mine.length) res = convertAction(u, 'player', pick(mine).id, pick(['stall', 'rest', 'bar'] as const), d, { hireMissing: true });
      if (res?.ok) u = res.state;
      if (key(u) === k0) { n++; worst = Math.max(worst, u.families.player.cash - c0); }
    }
  }
}
console.log(`random one-month sequences that end with the same holdings: ${n}; best cash change ${yen(worst)} (must be ≤ ¥0)`);
