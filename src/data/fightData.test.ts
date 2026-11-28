import { describe, expect, it } from 'vitest';
import rawGameData from '../../data/game-data.json';
import { gameData, validateGameData } from './index';

const copy = () => structuredClone(rawGameData) as Record<string, any>;

describe('fights section (data v13)', () => {
  it('loads with the designer numbers', () => {
    const f = gameData.fights;
    expect(gameData.version).toBe('v15-2026-11-28');
    expect(f.enabled).toBe(true);
    expect([f.home, f.sharpness, f.response, f.prepCost]).toEqual([1.35, 2, 1.5, 200]);
    expect([f.suspAtt, f.suspAttStep, f.suspDef, f.trustAtt]).toEqual([20, 10, 5, 4]);
    expect([f.winLossAtt, f.winLossDef, f.loseLossAtt, f.loseLossDef]).toEqual([0.2, 0.5, 0.5, 0.2]);
    expect([f.closeMonths, f.maxPerMonth, f.firstMonth]).toEqual([2, 1, 3]);
    expect([f.villageRaidTrust, f.shopsRaidTrust, f.nearVillageTrust]).toEqual([10, 0, 2]);
    expect(f.rival.matchMax).toBe(5);
    expect(Object.keys(f.rules)).toHaveLength(9);
  });

  it('reports a missing section and wrong fields', () => {
    const d = copy();
    delete d.fights;
    expect(validateGameData(d)).toContain('fights: section is missing');
    const e = copy();
    e.fights.home = 'x';
    e.fights.enabled = 1;
    e.fights.winLossDef = 1.5;
    delete e.fights.rival.minSwing;
    delete e.fights.rules.won;
    const p = validateGameData(e);
    expect(p).toContain('fights.home: should be a number, found "x"');
    expect(p).toContain('fights.enabled: should be true or false');
    expect(p).toContain('fights.winLossDef: should be between 0 and 1, found 1.5');
    expect(p).toContain('fights.rival.minSwing: should be a number, found undefined');
    expect(p).toContain('fights.rules.won: should be text');
  });

  it('refuses settings the engine does not support', () => {
    const d = copy();
    d.fights.stealMode = 'normal';
    d.fights.cooldownMonths = 4;
    const p = validateGameData(d);
    expect(p).toContain('fights.stealMode: should be "payday", found "normal"');
    expect(p).toContain('fights.cooldownMonths: only 0 is supported, found 4');
  });

  it('still loads the old placeholders without reading them', () => {
    const d = copy();
    d.fights_stage2 = { anything: 'goes' };
    expect(validateGameData(d)).toEqual([]);
  });
});
