// Final check of a candidate set: mirror (2,000) + style circle vs the rival (1,000 each) + exploit probes.
import { fightData, games, fsum, line, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const cfg = JSON.parse(process.argv[2]);
const data = fightData(cfg);
const NM = Number(process.env.NM ?? 2000), NS = Number(process.env.NS ?? 1000);
const styles: Record<string, Partial<FightProfile>> = {
  'peaceful (0 free)': FP.peaceful,
  'guarded (2 free)': { ...FP.guarded, keepFree: 2 },
  'raider (0 free)': FP.raider,
  'raider + 2 free': { ...FP.raider, keepFree: 2 },
  'adaptive': FP.adaptive,
  'town raider + 2 free': { ...FP.townRaider, keepFree: 2 },
  'bait: hold 5 free': { ...FP.guarded, keepFree: 5 },
};
const m = fsum(games(data, NM));
console.log(line(`MIRROR (${NM})`, m));
console.log('  fights by month', m.months.slice(3).map((x) => (x / m.n).toFixed(2)).join(' '), '· games with ≥1 fight', (m.gamesWithFight * 100).toFixed(0) + '%', '· swing won ¥' + Math.round(m.swingWon), '· stolen ¥' + Math.round(m.stolen), '· lost/fight', m.lost.toFixed(1));
for (const [k, p] of Object.entries(styles)) {
  const r = fsum(games(data, NS, { player: p as FightProfile }));
  console.log(line(k, r) + ` · tgt ${Object.entries(r.targets).map(([a, b]) => `${a}:${(b / r.n).toFixed(2)}`).join(' ')}`);
}
