// Checks the v14 additions: `unlock`, businesses[].availableFromMonth and `rivalTiers` (GDD v3.1).
// Returns problems in plain words (empty list = all good).

import { BUSINESS_IDS } from './types';
import { checkTierHabits } from './validateTierHabits';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isWhole = (v: unknown): v is number => isNum(v) && Number.isInteger(v);

function months(raw: Obj): number {
  return isObj(raw.game) && isNum(raw.game.months) ? raw.game.months : Infinity;
}

function checkUnlock(raw: Obj, problems: string[]): void {
  const unlock = raw.unlock;
  if (!isObj(unlock)) {
    problems.push('unlock: section is missing');
    return;
  }
  for (const [key, month] of Object.entries(unlock)) {
    if (key === 'rule' || key.startsWith('_')) continue;
    if (!BUSINESS_IDS.includes(key as never)) problems.push(`unlock.${key}: not a business type`);
    else if (!isWhole(month) || month < 1 || month > months(raw)) {
      problems.push(`unlock.${key}: should be a month from 1 to ${months(raw)}, found ${JSON.stringify(month)}`);
    }
  }
  // Each business's availableFromMonth is the sheet's copy of unlock (types not listed = month 1).
  if (!Array.isArray(raw.businesses)) return;
  for (const b of raw.businesses) {
    if (!isObj(b)) continue;
    const expected = isNum(unlock[b.id as string]) ? (unlock[b.id as string] as number) : 1;
    if (!isWhole(b.availableFromMonth)) {
      problems.push(`businesses[${String(b.id)}].availableFromMonth: should be a whole number`);
    } else if (b.availableFromMonth !== expected) {
      problems.push(
        `businesses[${String(b.id)}].availableFromMonth (${b.availableFromMonth}) differs from unlock (${expected})`,
      );
    }
  }
}

function checkHabits(v: unknown, where: string, problems: string[]): void {
  if (!isObj(v)) problems.push(`${where}: should be a list of habits ({} for none)`);
}

function checkTiers(raw: Obj, problems: string[]): void {
  const rt = raw.rivalTiers;
  if (!isObj(rt)) {
    problems.push('rivalTiers: section is missing');
    return;
  }
  const tiers = rt.tiers;
  if (!Array.isArray(tiers) || tiers.length === 0 || !tiers.every(isObj)) {
    problems.push('rivalTiers.tiers: should be a list of tiers');
    return;
  }
  tiers.forEach((t, i) => {
    const where = `rivalTiers.tiers[${i}]`;
    if (t.tier !== i + 1) problems.push(`${where}.tier: should be ${i + 1}, found ${JSON.stringify(t.tier)}`);
    if (typeof t.name !== 'string') problems.push(`${where}.name: should be text`);
    if (!isNum(t.firstMoverStartCash) || t.firstMoverStartCash <= 0) {
      problems.push(`${where}.firstMoverStartCash: should be a positive number`);
    }
    if (isNum(t.firstMoverStartCash) && isObj(raw.start) && isNum(raw.start.cash) && t.firstMoverStartCash > raw.start.cash) {
      problems.push(`${where}.firstMoverStartCash: should be at most start.cash (${raw.start.cash})`);
    }
    checkHabits(t.eco, `${where}.eco`, problems);
    if (t.fight !== null) checkHabits(t.fight, `${where}.fight`, problems);
    if (isObj(t.eco) && (t.fight === null || isObj(t.fight))) checkTierHabits(t.eco, t.fight as Obj | null, where, problems);
  });
  const rank = rt.rank;
  if (!isObj(rank)) {
    problems.push('rivalTiers.rank: section is missing');
    return;
  }
  for (const f of ['startTier', 'afterWin', 'afterLoss']) {
    if (!isWhole(rank[f])) problems.push(`rivalTiers.rank.${f}: should be a whole number`);
  }
  if (isWhole(rank.startTier) && (rank.startTier < 1 || rank.startTier > tiers.length)) {
    problems.push(`rivalTiers.rank.startTier: should be a tier from 1 to ${tiers.length}`);
  }
}

export function validateS4(raw: Obj): string[] {
  const problems: string[] = [];
  checkUnlock(raw, problems);
  checkTiers(raw, problems);
  return problems;
}
