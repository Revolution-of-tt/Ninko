// v13: which habits of a strong bot matter? Forward: rival + one habit. Backward: bot − one habit.
// Usage: hablate.ts <bots.json> <name> [N]
import { readFileSync } from 'fs';
import { fightData, botGames, stat, pc, type Bot } from './hlib';
import { rivalProfile } from '../src/engine/rival';
const bot: Bot = JSON.parse(readFileSync(process.argv[2], 'utf8'))[process.argv[3]];
const N = +(process.argv[4] ?? 400);
const data = fightData({});
const def = rivalProfile(data) as any;
const w = (b: Bot | null) => { const r = stat(botGames(data, N, b, 300001)); return `${pc(r.win).padStart(6)}  (NW ${Math.round(r.nwP / 1000)}k vs ${Math.round(r.nwR / 1000)}k, rival attacks ${r.rAtt.toFixed(2)}, police ${r.policeP.toFixed(2)})`; };
console.log('rival clone            ', w(null));
console.log('full bot               ', w(bot));
console.log('bot economy, rival fight', w({ eco: bot.eco, fight: def.fight }));
console.log('rival economy, bot fight', w({ eco: {}, fight: bot.fight }));
for (const [key, v] of Object.entries(bot.eco)) {
  if (JSON.stringify(def[key] ?? (key === 'reserveMode' ? 'months' : key.startsWith('minBuild') ? 0 : false)) === JSON.stringify(v)) continue;
  const fwd = w({ eco: { [key]: v }, fight: bot.fight });
  const back = w({ eco: { ...bot.eco, [key]: def[key] }, fight: bot.fight });
  console.log(`${(key + '=' + v).padEnd(26)} rival+guard+this: ${fwd}\n${''.padEnd(26)} bot without it:   ${back}`);
}
