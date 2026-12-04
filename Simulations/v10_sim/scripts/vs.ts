// Village/Shops study: base = exported v11 data; variants via v10.* patches.
import fs from 'fs';
import { makeData, run, profile, pct, fmt, yen } from './lib';
const raw = JSON.parse(fs.readFileSync('/tmp/exp11.json', 'utf8'));
const which = process.argv[2]; const hs = Number(process.argv[3] ?? 11150); const N = Number(process.argv[4] ?? 1000);
const V: Record<string, Record<string, unknown>> = {
  base: {},
  a2: { 'v10.zoneBoom': { R: 0.03, SHO: 0.03 } },
  a2d: { 'v10.zoneBoom': { R: 0.03, SHO: 0.03 }, 'v10.villageSuspicion': -1, 'v10.shopBusinessBonus': 0.05 },
  a0d: { 'v10.zoneBoom': { R: 0, SHO: 0 }, 'v10.villageSuspicion': -1, 'v10.shopBusinessBonus': 0.05 },
  a2d2: { 'v10.zoneBoom': { R: 0.03, SHO: 0.03 }, 'v10.villageSuspicion': -1, 'v10.shopBusinessBonus': 0.1 },
};
const d = makeData({ ...V[which], 'turnOrder.firstMoverStartCash': hs }, raw);
const m = run(d, N, {}, 1, true);
console.log(`[${which} @${hs}] varied first-mover ${pct(m.firstWin)} · 90% m${fmt(m.month90)} · full m${fmt(m.fillMonth)} (${pct(m.filledShare)}) · villages bought ${fmt(m.villagesBought,2)}/fam avg m${fmt(m.villageMonth)} · shops ${fmt(m.shopsBought,2)}/fam m${fmt(m.shopMonth)} · dens ${fmt(m.densPerFamily,2)} · raids ${fmt(m.raidsPerFamily,2)} · NW ${yen(m.nwFirst)} · losses ${pct(m.lossShare)}`);
if (process.argv[5] === 'strat') {
  for (const [name, ch] of [['Rival plan (mirror)', {}], ['Villages first', { buyZones: 'villagesFirst' }], ['Shops first', { buyZones: 'shopsFirst' }], ['Never Village/Shops', { buyZones: 'emptyOnly' }]] as const) {
    const r = run(d, N, { player: profile(d, ch as any) });
    console.log(`   ${name}: player wins ${pct(r.playerWin)} · NW ${yen(r.nwPlayer)} vs ${yen(r.nwRival)} · losses ${pct(r.playerLossShare)}`);
  }
}
