// First look: mirror (rival vs rival) with fights on, and fights-off control.
import { fightData, games, fsum, line, FP } from './flib';
const N = Number(process.argv[2] ?? 400);
const off = fightData({}, {}, false);
console.log(line('fights OFF (control)', fsum(games(off, N))));
const on = fightData();
const r = fsum(games(on, N));
console.log(line('mirror rival/rival', r));
console.log(JSON.stringify({ targets: r.targets, months: r.months.slice(1), swing: Math.round(r.swingWon), stolen: Math.round(r.stolen), fighters: r.fighters, lost: r.lost, cancelled: r.cancelled, withFight: r.gamesWithFight, loss: r.lossReasons }));
for (const k of ['peaceful', 'guarded', 'raider', 'townRaider', 'adaptive'] as const) {
  console.log(line(`${k} vs rival`, fsum(games(on, N, { player: FP[k] }))));
}
