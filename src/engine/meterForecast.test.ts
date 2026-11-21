// Projected Suspicion and Trust (top bar, GDD v3.1 §23) must equal what the month end really does.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { orderFight } from './fights/orderFight';
import { fightGame } from './fights/fightTestSupport';
import { policeRaidAhead, suspicionForecast, trustForecast } from './meterForecast';
import { simpleBotTurn } from './testBots';
import { endMonth, newGame } from './turnFlow';

describe('Suspicion and Trust forecast', () => {
  it('equals the month end in 50 bot games (months without fights against you or a police raid)', () => {
    let checked = 0;
    for (let seed = 1; seed <= 50; seed++) {
      let s = newGame({ seed, data });
      while (!s.over) {
        s = simpleBotTurn(s, data);
        const sus = suspicionForecast(s, 'player', data);
        const tru = trustForecast(s, 'player', data);
        const month = s.month;
        s = endMonth(s, data);
        const r = s.lastReports!.player;
        const hit = s.fightLog.some((f) => f.month === month && (f.defender === 'player' || f.attacker === 'player'));
        if (hit || r.raid) continue;
        // The month end clamps 0–100; the forecast doesn't.
        expect(Math.min(100, Math.max(0, sus.next))).toBeCloseTo(r.suspicionAfter, 6);
        expect(Math.min(data.trust.max, Math.max(0, tru.next))).toBeCloseTo(r.trustAfter, 6);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(500);
  });

  it('counts a pending attack: +20 Suspicion for the first, its Trust cost, and a police raid warning', () => {
    const s = fightGame({ playerFree: 10 });
    const before = suspicionForecast(s, 'player', data);
    const r = orderFight(s, 'player', 'D3', 6, data);
    if (!r.ok) throw new Error(r.error);
    const after = suspicionForecast(r.state, 'player', data);
    expect(after.next - before.next).toBe(data.fights.suspAtt);
    expect(after.parts).toContainEqual({ source: 'attack', amount: data.fights.suspAtt });
    expect(trustForecast(r.state, 'player', data).parts.find((p) => p.source === 'attack')!.amount).toBeLessThan(0);
    const hot = { ...r.state, families: { ...r.state.families, player: { ...r.state.families.player, suspicion: 90 } } };
    expect(policeRaidAhead(hot, 'player', data)).toBe(true);
    expect(policeRaidAhead(s, 'player', data)).toBe(false);
  });
});
