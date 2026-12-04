// Runs the exported v10 game-data.json directly: scripted plans, balance (varied + identical), invariants.
import fs from 'fs';
import { makeData, run, pct, fmt, yen } from './lib';
import { rules } from '../src/engine/v10';
import { validateGameData } from '../src/data';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
console.log('validator problems:', validateGameData(raw));
const d = makeData({}, raw);
console.log('rules read from data:', JSON.stringify(rules(d)));
const v = run(d, 2000, {}, 1, true), i = run(d, 1000);
console.log(`varied habits (2,000): first mover ${pct(v.firstWin)} · 90% owned m${fmt(v.month90)} · full m${fmt(v.fillMonth)} (${pct(v.filledShare)}) · dens ${fmt(v.densPerFamily,2)} · converts ${fmt(v.convertsPerFamily,1)} · NW ${yen(v.nwFirst)} · losses ${pct(v.lossShare)}`);
console.log(`identical bots (1,000): first mover ${pct(i.firstWin)} · full m${fmt(i.fillMonth)} · losses ${pct(i.lossShare)}`);
