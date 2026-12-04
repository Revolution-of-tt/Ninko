import { makeData } from './lib';
import { buyBlockAction, buildAction, endMonth, newGame, checkInvariants, freeGangMembers, workingGangMembers, netWorth, paydayDue, type GameState, type ActionResult } from '../src/engine';
import { sellAction, convertAction, staffAction } from '../src/engine/actions';
import { salePrice } from '../src/engine/orders';
import { blockPrice } from '../src/engine/blockRules';
import { normalTestTown } from '../src/engine/testSupport';
const ok = (c: boolean, msg: string) => console.log((c ? 'PASS ' : 'FAIL ') + msg);
const must = (r: ActionResult) => { if (!r.ok) throw new Error(r.error); return r.state; };
const hire = { hireMissing: true };
const all = { 'v10.sell': true, 'v10.sellAgentFee': 0.03, 'v10.sellMarketDrop': 0.05, 'v10.convert': true, 'v10.demolishFeeShare': 0.25, 'v10.demolishMonths': 1, 'v10.noGuardEmpty': true, 'v10.staffOnOpen': true };
const d = makeData({ ...all, 'start.cash': 60000, 'turnOrder.firstMoverStartCash': 60000 });
// seed 7 = player moves first (rival hasn't bought anything yet)
const g = (s0?: GameState) => { const x = s0 ?? newGame({ seed: 7, data: d, town: normalTestTown() }); if (x.firstMover !== 'player') throw new Error('pick another seed'); return x; };
const lotIds = (s: GameState) => s.town.blocks.filter(b => b.zone==='LOT' && b.owner===null).map(b=>b.id);
// coin flip may make rival move first and buy; use player side regardless
let s = g();
const c0 = s.families.player.cash;
const [a, b2] = lotIds(s);
// 1. buy then sell straight back: lose only the fee
s = must(buyBlockAction(s,'player',a,d,hire));
ok(workingGangMembers(s.town,'player',d) === 2 + 2, 'noGuardEmpty: bought empty space needs no guard (only HQ 2 + villages 2)');
const paid = c0 - s.families.player.cash;
s = must(sellAction(s,'player',a,d));
const back = s.families.player.cash - (c0 - paid);
ok(Math.abs(back - paid*0.97) < 1e-6 && back < paid, `buy ¥${paid.toFixed(0)} → sell back ¥${back.toFixed(2)} (= price −3% fee: no profit)`);
ok(Math.abs(s.landIndex - 1) < 1e-9, `land index after buy+sell = ${s.landIndex.toFixed(4)} (back to 1.0)`);
// 2. buy A, someone buys B, sell A: small profit
s = g(); const c1 = s.families.player.cash;
s = must(buyBlockAction(s,'player',a,d,hire)); const pA = c1 - s.families.player.cash;
s = must(buyBlockAction(s,'rival',b2,d,hire));
const sp = salePrice(s,a,d); s = must(sellAction(s,'player',a,d));
ok(sp > pA, `buy A ¥${pA.toFixed(0)}, rival buys B, sell A ¥${sp.toFixed(0)} → +${((sp/pA-1)*100).toFixed(1)}%`);
// 3. loop exploit: buy/sell same block 10 times
s = g(); const c2 = s.families.player.cash;
for (let i=0;i<10;i++){ s = must(buyBlockAction(s,'player',a,d,hire)); s = must(sellAction(s,'player',a,d)); }
ok(s.families.player.cash < c2, `10 buy/sell loops: cash ${c2} → ${s.families.player.cash.toFixed(0)} (loses money)`);
// 4. staffOnOpen: build bar, no hires, not open next month until staffed
s = g(); s = must(buyBlockAction(s,'player',a,d,hire));
const gm = s.families.player.gangMembers;
s = must(buildAction(s,'player',a,'bar',d,hire));
ok(s.families.player.gangMembers === gm, 'staffOnOpen: building a bar hires nobody');
s = endMonth(s,d); // month 2 (rival plays in between)
const inc0 = paydayDue(s,'player',d).income;
ok(!s.history.player[0].log.some(e=>e.kind==='recruit'), 'no recruit in month 1');
const bar = s.town.blocks.find(b=>b.id===a)!;
ok(bar.business!.staffed === false, 'bar ready in month 2 but unstaffed');
s = must(staffAction(s,'player',a,d,hire));
const inc1 = paydayDue(s,'player',d).income;
ok(inc1 > inc0 + 1000, `staffing opens it: payday income ${inc0.toFixed(0)} → ${inc1.toFixed(0)}`);
// 5. convert bar → gambling den: fee 25% of 4000, new cost 12000, old value out, opens after 1 (demolish) + 2 months
const cashB = s.families.player.cash, bvB = s.families.player.businessValue;
s = must(convertAction(s,'player',a,'gam',d,hire));
ok(Math.abs((cashB - s.families.player.cash) - (1000 + 12000 - s.families.player.thisMonth.keptIncome + s.families.player.thisMonth.keptIncome)) < 1e-6, `convert cost: ¥${(cashB - s.families.player.cash).toFixed(0)} incl. income kept`);
ok(Math.abs(s.families.player.businessValue - (bvB - 2800 + 8400)) < 1e-6, 'business value: −70% of bar +70% of den');
ok(s.families.player.thisMonth.keptIncome > 0, `this month's bar income kept: ¥${s.families.player.thisMonth.keptIncome.toFixed(0)}`);
ok(s.town.blocks.find(b=>b.id===a)!.business!.startedMonth === 3, 'den construction starts month 3 (after 1 demolition month), opens month 5');
// 6. sell a block with business: land price only, business value gone, staff free
const fBefore = s.families.player; const freeBefore = freeGangMembers(s.town,'player',fBefore.gangMembers,d);
const sp2 = salePrice(s,a,d);
s = must(sellAction(s,'player',a,d));
ok(Math.abs(s.families.player.businessValue - (fBefore.businessValue - 8400)) < 1e-6, `sell with business: get land price ¥${sp2.toFixed(0)} only, den value removed`);
ok(freeGangMembers(s.town,'player',s.families.player.gangMembers,d) >= freeBefore, 'staff become free');
// 7. random auto-play with all rules: invariants
import { createRng } from '../src/engine';
let problems = 0, moves = 0, refused = 0;
for (let seed = 1; seed <= 200; seed++) {
  const dd = makeData({ ...all, 'game.months': 18 });
  let st = newGame({ seed, data: dd }); const rng = createRng(seed*7+1);
  while (!st.over) {
    for (let k = 0; k < 8; k++) {
      const mine = st.town.blocks.filter(b=>b.owner==='player' && b.zone==='LOT');
      const free = st.town.blocks.filter(b=>b.owner===null && ['R','SHO','LOT'].includes(b.zone));
      const pick = <T,>(xs: T[]) => xs[rng.int(xs.length)];
      const types = ['stall','rest','bar','ent','gam'] as const;
      const r = rng.int(5);
      let res: ActionResult | null = null;
      if (r===0 && free.length) res = buyBlockAction(st,'player',pick(free).id,dd,hire);
      if (r===1 && mine.length) res = buildAction(st,'player',pick(mine).id,pick([...types]),dd,hire);
      if (r===2 && mine.length) res = sellAction(st,'player',pick(mine).id,dd);
      if (r===3 && mine.length) res = convertAction(st,'player',pick(mine).id,pick([...types]),dd,hire);
      if (r===4 && mine.length) res = staffAction(st,'player',pick(mine).id,dd,hire);
      if (!res) continue; moves++;
      if (res.ok) { st = res.state; problems += checkInvariants(st,dd,'planning').length; } else refused++;
    }
    st = endMonth(st,dd);
    const p = checkInvariants(st,dd,'resolved'); if (p.length && problems < 5) console.log(p); problems += p.length;
  }
}
ok(problems === 0, `random auto-play, 200 games × 18 months, all new rules: ${moves} moves (${refused} refused), ${problems} rule problems`);
