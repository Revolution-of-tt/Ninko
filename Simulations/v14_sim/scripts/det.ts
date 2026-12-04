import fs from 'fs'; import { makeData, run, pct } from './lib';
const d = makeData(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));
const r = run(d, 1000); console.log('identical bots: first-mover wins', pct(r.firstWin), '· player (any order) wins', pct(r.playerWin));
