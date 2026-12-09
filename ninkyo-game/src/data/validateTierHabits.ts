// Checks every key of a rival tier's eco / fight habits (docs/Rival_v2_spec.md): an unknown key or a
// wrong value would silently do nothing, so the validator names it. Returns problems in plain words.

type Obj = Record<string, unknown>;
type Check = (v: unknown) => boolean;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v);
const bool: Check = (v) => typeof v === 'boolean';
const oneOf = (...xs: unknown[]): Check => (v) => xs.includes(v);

/** eco keys the engine knows (posture is checked on its own). */
const ECO: Record<string, Check> = {
  reserveMode: oneOf('months', 'safe'),
  reserveMonths: num,
  bribeAt: num,
  fees: oneOf('rival', 'L', 'M', 'H'),
  feeHighAt: num,
  feeLowAt: num,
  endgameFees: bool,
  minBuildIncome: num,
  minBuildIncomeUntil: num,
  buildPick: oneOf('income'),
  maxDens: num,
  maxVenues: num,
  densFrom: num,
  skipGamblingBelowTrust: num,
  buildMinMonths: num,
  buyZones: oneOf('all', 'emptyThenShops'),
  buyPerMonth: num,
  maxActions: (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0,
  buyFirst: bool,
  convert: bool,
  convertMinGain: num,
  convertMinMonths: num,
  convertWhen: oneOf('beforeBuy', 'afterBuy'),
  // Not implemented: only 0 is allowed. saveBlocksBuy only matters while saving for a bigger business (patience > 0).
  patience: oneOf(0),
  saveBlocksBuy: bool,
  // v15: Shops first in the buying order from this month (a whole month, 1 or more).
  shopsFrom: (v) => Number.isInteger(v) && (v as number) >= 1,
  // v16: pick business + space together by block-based net income (S5c spec §3).
  placeAware: bool,
};

/** fight keys (style 'rival'). */
const FIGHT: Record<string, Check> = {
  style: oneOf('rival'),
  weakAt: num,
  minChance: num,
  strikeBackChance: num,
  minSwing: num,
  minEdge: num,
  maxFighters: num,
  maxSuspicion: num,
  trustFloor: num,
  reserveMonths: num,
  attackFrom: num,
  noSlow: bool,
  townTargets: bool,
  matchMax: num,
  chestRatio: num,
  chestAfterHit: num,
  baseChest: num,
  matchLowest2: bool,
  dismissAbove: bool,
};

/** v15 fight.late: from month `from` these fight keys replace the normal ones (after posture). */
const LATE: Record<string, Check> = {
  from: (v) => Number.isInteger(v) && (v as number) >= 1,
  minChance: num,
  minEdge: num,
  maxSuspicion: num,
  maxFighters: num,
};

function checkLate(late: unknown, where: string, problems: string[]): void {
  if (!isObj(late)) {
    problems.push(`${where}: should be { from, minChance?, minEdge?, maxSuspicion?, maxFighters? }`);
    return;
  }
  if (late.from === undefined) problems.push(`${where}.from: missing (the month the late keys start)`);
  checkKeys(late, LATE, where, problems);
}

function checkKeys(obj: Obj, known: Record<string, Check>, where: string, problems: string[], skip: string[] = []): void {
  for (const [key, value] of Object.entries(obj)) {
    if (skip.includes(key)) continue;
    const check = known[key];
    if (!check) problems.push(`${where}.${key}: unknown key`);
    else if (!check(value)) problems.push(`${where}.${key}: value ${JSON.stringify(value)} isn't allowed`);
  }
}

function checkPosture(p: unknown, where: string, problems: string[]): void {
  if (!isObj(p)) {
    problems.push(`${where}: should be { behindAt, aheadAt, behind, ahead }`);
    return;
  }
  for (const f of ['behindAt', 'aheadAt']) if (!num(p[f])) problems.push(`${where}.${f}: should be a number`);
  for (const side of ['behind', 'ahead']) {
    const mod = p[side];
    if (mod === undefined) continue;
    if (!isObj(mod)) {
      problems.push(`${where}.${side}: should be a list of habits`);
      continue;
    }
    checkKeys(mod, ECO, `${where}.${side}`, problems, ['fight']);
    if (mod.fight !== undefined) {
      if (isObj(mod.fight)) checkKeys(mod.fight, FIGHT, `${where}.${side}.fight`, problems);
      else problems.push(`${where}.${side}.fight: should be a list of habits`);
    }
  }
  for (const key of Object.keys(p)) {
    if (!['behindAt', 'aheadAt', 'behind', 'ahead'].includes(key)) problems.push(`${where}.${key}: unknown key`);
  }
}

/** eco and fight of one tier (both already known to be objects, fight may be null). */
export function checkTierHabits(eco: Obj, fight: Obj | null, where: string, problems: string[]): void {
  checkKeys(eco, ECO, `${where}.eco`, problems, ['posture']);
  if (eco.posture !== undefined) checkPosture(eco.posture, `${where}.eco.posture`, problems);
  if (fight) {
    checkKeys(fight, FIGHT, `${where}.fight`, problems, ['late']);
    if (fight.late !== undefined) checkLate(fight.late, `${where}.fight.late`, problems);
  }
}
