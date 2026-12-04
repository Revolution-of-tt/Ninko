// gate: rival clone through hlib must look like the mirror; engine knobs off = v12 results
import { fightData, botGames, stat, row } from './hlib';
import { games, fsum, line } from './flib';
const data = fightData({});
console.log(line('MIRROR flib (1000)', fsum(games(data, 1000))));
console.log(row('rival clone (no P noise)', stat(botGames(data, 1000, null))));
