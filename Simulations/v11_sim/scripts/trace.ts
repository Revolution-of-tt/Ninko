import { fightData, FP } from './flib';
import { endMonthSteps, newGame, freeGangMembers } from '../src/engine';
import { ruleBasedTurn, rivalProfile, profileOverride } from '../src/engine/rival';
import { nw } from './lib';
const data = fightData();
const style = (process.argv[2] ?? 'guarded') as keyof typeof FP;
const seed = Number(process.argv[3] ?? 5);
profileOverride.player = { ...rivalProfile(data), fight: FP[style] };
let s = newGame({ seed, data });
while (!s.over) {
  s = ruleBasedTurn(s, 'player', data, profileOverride.player);
  const st = endMonthSteps(s, data);
  const b = st.beforeResults;
  const row = (['player', 'rival'] as const).map((o) => {
    const f = b.families[o];
    return `${o[0]} cash ${Math.round(f.cash)} gm ${f.gangMembers} free ${freeGangMembers(b.town, o, f.gangMembers, data)} T ${f.trust} S ${f.suspicion} biz ${b.town.blocks.filter((x) => x.owner === o && x.business).map((x) => x.business!.type + (x.business!.staffed ? '' : '*')).join(',')}`;
  });
  const fl = (b.fightLog ?? []).filter((f) => f.month === s.month).map((f) => `${f.attacker}->${f.target} A${f.fighters} D${f.defense} ${f.won ? 'WON' : 'lost'}`);
  console.log(`m${s.month}`, row.join(' | '), fl.join('; '));
  s = st.after;
}
console.log('NW', Math.round(nw(s, 'player', data)), Math.round(nw(s, 'rival', data)), s.families.player.lost, s.families.rival.lost);
