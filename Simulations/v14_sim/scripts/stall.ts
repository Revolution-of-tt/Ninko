// Stall role: how much does building stalls matter? Player with stalls vs without, same rival.
import { fightData, games, fsum, FP } from './flib';
import type { FightProfile } from '../src/engine/fights';
const [name, p] = process.argv.slice(2);
const data = fightData({}, JSON.parse(p));
const N = 500;
const G2 = { ...FP.guarded, keepFree: 2 } as FightProfile;
const m = games(data, N);
const stalls = m.reduce((a, g) => a + (g.builds.rival.stall ?? 0) + (g.builds.player.stall ?? 0), 0) / (2 * N);
const conv = m.reduce((a, g) => a + g.converts.rival + g.converts.player, 0) / (2 * N);
const w = fsum(games(data, N, { player: G2 }, {})).playerWin;
const wo = fsum(games(data, N, { player: G2 }, { minBuildIncome: 900 })).playerWin;
const mf = fsum(m);
console.log(`${name.padEnd(22)} mirror 1st ${(mf.firstWin*100).toFixed(1)}% · stalls/family ${stalls.toFixed(2)} · converts ${conv.toFixed(2)} · guard2 with stalls ${(w*100).toFixed(1)}% vs never-stall ${(wo*100).toFixed(1)}% → stall worth ${((w-wo)*100).toFixed(1)} pts`);
