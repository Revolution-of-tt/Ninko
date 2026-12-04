// Does the built-in 12-fighter cap matter for tiers 1-2? Same setup as hregress, with fights.rival.maxFighters = CAP.
import { fightData, botGames, stat } from './hlib';
import { RAW } from './flib';
const CAP = +(process.argv[2] ?? 99), N = 500;
for (const t of RAW.rivalTiers.tiers.slice(0, 3)) {
  const data = fightData({ rival: { maxFighters: CAP } }, { 'turnOrder.firstMoverStartCash': t.firstMoverStartCash });
  const f = t.fight ?? { ...RAW.fights.rival, maxFighters: CAP };
  const s = stat(botGames(data, N, null, 1, undefined, { eco: t.eco, fight: f }));
  console.log(`cap ${CAP} tier ${t.tier}: player ${s.win.toFixed(3)} (1st ${s.winFirst.toFixed(3)} 2nd ${s.winSecond.toFixed(3)}) fights ${s.fights.toFixed(3)} rival att ${s.rAtt.toFixed(3)} player att ${s.pAtt.toFixed(3)} NW ${Math.round(s.nwP)}/${Math.round(s.nwR)}`);
}
