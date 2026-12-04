// v13 look-ahead ("policy switching") bot: every month it tries each candidate style for this month's turn,
// plays the rest of the game forward R times with unknown future luck (and the default rival), and keeps the best.
// Usage: hlook.ts <cands.json: {name: Bot}> [N] [R] [seed0]
import { readFileSync } from 'fs';
import { fightData, botGames, botProfile, stat, row, type Bot } from './hlib';
import { endMonthSteps, type GameState } from '../src/engine';
import { ruleBasedTurn, profileOverride } from '../src/engine/rival';
import { nw, type Policy } from './lib';
const cands: Record<string, Bot> = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const N = +(process.argv[3] ?? 100), R = +(process.argv[4] ?? 2), seed0 = +(process.argv[5] ?? 700001);
const data = fightData(JSON.parse(process.env.CFG ?? '{}'), JSON.parse(process.env.PATCH ?? '{}'));
const profs = Object.entries(cands).map(([name, b]) => ({ name, p: botProfile(data, b) }));
const picks: Record<string, number> = {};
const mix = (x: number, r: number) => (Math.imul(x ^ (r * 0x9e3779b1), 0x85ebca6b) ^ (x >>> 13)) >>> 0;
const OBJ = process.env.LOBJ ?? 'margin';
const policy: Policy = (s, d) => {
  const saved = profileOverride.rival; delete profileOverride.rival; // rollouts assume the default rival
  let best = profs[0], bestScore = -Infinity, bestState: GameState | null = null;
  for (const c of profs) {
    const s1 = ruleBasedTurn(s, 'player', d, c.p);
    let score = 0;
    for (let r = 1; r <= R; r++) {
      let s2: GameState = endMonthSteps({ ...s1, rngState: mix(s1.rngState, r) }, d).after;
      while (!s2.over) s2 = endMonthSteps(ruleBasedTurn(s2, 'player', d, c.p), d).after;
      const lostP = !!s2.families.player.lost, lostR = !!s2.families.rival.lost;
      const m = lostP ? -3e5 : lostR ? 3e5 : nw(s2, 'player', d) - nw(s2, 'rival', d);
      score += OBJ === 'win' ? (m > 0 ? 1 : 0) + m / 1e7 : m;
    }
    if (score > bestScore) { bestScore = score; best = c; bestState = s1; }
  }
  if (saved) profileOverride.rival = saved;
  picks[best.name] = (picks[best.name] ?? 0) + 1;
  return bestState!;
};
const t0 = Date.now();
const gs = botGames(data, N, null, seed0, policy);
console.log(row(`LOOK-AHEAD (${profs.length} styles, R=${R})`, stat(gs)), `· ${((Date.now() - t0) / 1000).toFixed(0)}s`);
console.log('  style picked (share of months):', Object.entries(picks).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${(b / (N * 18) * 100).toFixed(0)}%`).join(' · '));
if (process.env.SHOWBASE) for (const [name, b] of Object.entries(cands)) console.log(row('  fixed: ' + name, stat(botGames(data, N, b, seed0))));
