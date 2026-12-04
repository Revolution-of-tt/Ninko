import { describe, expect, it } from 'vitest';
import rawGameData from '../../data/game-data.json';
import { gameData, validateGameData } from '.';

const copy = () => JSON.parse(JSON.stringify(rawGameData));

describe('v16 data: greyBonus and eco.placeAware (S5c)', () => {
  it('loads the v16 numbers', () => {
    expect(gameData.version.startsWith('v16')).toBe(true);
    expect(gameData.greyBonus).toEqual({ PORT: { bar: 1.2 }, OFF: { rest: 1.2 }, FAC: { stall: 1.5 } });
    for (const t of gameData.rivalTiers.tiers) expect(t.eco.placeAware).toBe(true);
    expect(validateGameData(rawGameData)).toEqual([]);
  });

  it('greyBonus is optional', () => {
    const d = copy();
    delete d.greyBonus;
    delete d.greyBonusRule;
    expect(validateGameData(d)).toEqual([]);
  });

  it('names a bad zone, business or multiplier', () => {
    const d = copy();
    d.greyBonus.MOON = { bar: 2 };
    d.greyBonus.PORT.casino = 1.2;
    d.greyBonus.OFF.rest = 0.8;
    d.greyBonus.FAC.stall = '1.5';
    const p = validateGameData(d);
    expect(p).toContain('greyBonus.MOON: not a zone code');
    expect(p).toContain('greyBonus.PORT.casino: not a business type');
    expect(p).toContain('greyBonus.OFF.rest: should be a multiplier of 1 or more, found 0.8');
    expect(p).toContain('greyBonus.FAC.stall: should be a multiplier of 1 or more, found "1.5"');
  });

  it('placeAware must be true or false', () => {
    const d = copy();
    d.rivalTiers.tiers[0].eco.placeAware = 'yes';
    expect(validateGameData(d)).toContain('rivalTiers.tiers[0].eco.placeAware: value "yes" isn\'t allowed');
  });
});
