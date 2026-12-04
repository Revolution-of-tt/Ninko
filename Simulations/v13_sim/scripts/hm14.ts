import { fightData, games, fsum, line } from '/sessions/rcw-01qmvt8wvb8izxctacnwfayv/mnt/Game design project 4/Simulations/v13_sim/scripts/flib';
const m = fsum(games(fightData({}), 2000));
console.log(line('mirror tier1 v14', m), '· games with a fight', (m.gamesWithFight*100).toFixed(0)+'%', '· late share', (m.lateShare*100).toFixed(0)+'%');
