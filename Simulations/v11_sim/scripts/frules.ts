// Rule checks on real games: closure months, stolen = payday line, losses rounding, cooldown, no fights < month 3,
// closed blocks earn nothing and can't be police-raided, Trust/Suspicion costs.
import { fightData, FP } from './flib';
import { endMonthSteps, newGame, monthIncome } from '../src/engine';
import { ruleBasedTurn, rivalProfile, profileOverride } from '../src/engine/rival';
import { isClosed } from '../src/engine/blockRules';
const data = fightData({ response: 1.5, cooldownMonths: 4, villageRaidTrust: 10, nearVillageTrust: 2, rival: { minSwing: 8000, minEdge: 1.5, baseChest: 1 } });
let checked = 0, problems: string[] = [];
for (let seed = 1; seed <= 300; seed++) {
  profileOverride.player = { ...rivalProfile(data), fight: FP.raider };
  let s = newGame({ seed, data });
  const states: any[] = [];
  while (!s.over) {
    s = ruleBasedTurn(s, 'player', data, profileOverride.player);
    const st = endMonthSteps(s, data);
    states.push({ before: s, fought: st.beforeResults, after: st.after });
    s = st.after;
  }
  for (const f of (s.fightLog ?? []).filter((x) => !x.cancelled)) {
    checked++;
    if (f.month < 3) problems.push(`fight in month ${f.month}`);
    const prev = (s.fightLog ?? []).filter((x) => !x.cancelled && x.attacker === f.attacker && x.month < f.month);
    if (prev.some((p) => f.month - p.month <= 4)) problems.push(`cooldown broken ${seed} m${f.month}`);
    const st = states[f.month - 1];
    const sbBefore = st.before.families[f.attacker].suspicion;
    const tgtLine = (() => { const inc = monthIncome(st.fought, f.defender, data); const l = inc.businesses.find((b) => b.blockId === f.targetId); return l ? l.amount * inc.trustMultiplier : null; })();
    if (f.won && tgtLine !== null && Math.abs(tgtLine - f.stolen) > 1) problems.push(`stolen ${f.stolen} vs line ${tgtLine}`);
    const expAtt = Math.floor((f.won ? 0.2 : 0.5) * f.fighters + 0.5);
    if (f.lostAtt !== expAtt) problems.push(`lostAtt ${f.lostAtt} vs ${expAtt}`);
    if (f.won && f.month <= 16) {
      const blkNext = states[f.month]?.before.town.blocks.find((b: any) => b.id === f.targetId);
      const blk3 = states[f.month + 2]?.before.town.blocks.find((b: any) => b.id === f.targetId);
      if (blkNext && blkNext.business && !isClosed(blkNext, f.month + 1)) problems.push(`not closed next month ${seed} m${f.month}`);
      if (blkNext && blkNext.business) {
        const inc = monthIncome(states[f.month].before, f.defender, data);
        if (inc.businesses.some((b) => b.blockId === f.targetId)) problems.push(`closed block earned ${seed}`);
      }
      if (blk3 && blk3.business && isClosed(blk3, f.month + 3)) problems.push(`still closed in N+3 ${seed}`);
    }
    if (f.trustCost !== 4 + (f.nearVillage ? 2 : 0) + (f.target === 'R' ? 10 : 0)) problems.push(`trust ${f.trustCost}`);
  }
  // police raids never hit a closed business
  for (const st of states) for (const o of ['player', 'rival'] as const) {
    const rep = st.after.history?.[o]?.[st.after.history[o].length - 1];
    if (rep?.raid) { const b = st.fought.town.blocks.find((x: any) => x.id === rep.raid.blockId); if (b && isClosed(b, rep.month)) problems.push('police raided closed'); }
  }
}
delete profileOverride.player;
console.log('fights checked', checked, 'problems', problems.length, problems.slice(0, 10));
