// Checks that a game-data object has every section and number the game needs.
// Returns a list of problems in plain words (empty list = all good).

import { BUSINESS_IDS, FEE_LEVEL_IDS, ZONE_CODES } from './types';
import { validateFights } from './validateFights';
import { validateGrey } from './validateGrey';
import { validateS4 } from './validateS4';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Number fields every simple section must have. */
const SECTION_NUMBERS: Record<string, string[]> = {
  game: ['months'],
  start: ['cash', 'gangMembers', 'trust', 'suspicion', 'villageBlocks', 'hqValue', 'hqGuards'],
  gangMembers: ['recruitCost', 'salaryPerMonth'],
  bonusSpace: ['incomeMultiplier', 'priceMultiplier'],
  watchedSpace: ['suspicionMultiplier', 'priceMultiplier'],
  suspicion: ['cooldownPerMonth', 'raidAt', 'afterRaid', 'warnAt'],
  bribe: ['firstCost', 'costIncreasePerBribe', 'suspicionRemoved', 'maxPerMonth'],
  trust: ['incomeEffectAtExtremes', 'loseAt', 'max'],
  land: ['valueGrowthPerMonth', 'businessValueShareOfBuildCost', 'priceRisePerBlockSold'],
  turnOrder: ['firstMoverStartCash'],
  shops: ['rentPerMonth', 'unsafeAboveSuspicion', 'unsafeRentMultiplier'],
  town: ['width', 'height', 'minBonusSpaces', 'minHqDistance'],
  rival: ['maxActionsPerMonth'],
  blockEffects: ['villageSuspicionPerBlockPerMonth', 'shopsBusinessIncomeBonusPerBlock'],
  selling: ['agentFee'],
  converting: ['demolishFeeShareOfOldBuildCost', 'demolishMonths'],
  balanceTest: ['reserveSpreadMonths', 'bribeSpread'],
  testAnchors: ['honestFinalNetWorth', 'greedyFinalNetWorth'],
};

const BUSINESS_NUMBERS = [
  'buildCost', 'buildMonths', 'gangMembers', 'incomePerMonth', 'suspicionPerMonth',
  'trustOnBuild', 'trustPerMonth', 'slowMultiplier', 'busyMultiplier',
];

function checkNumbers(obj: Obj, fields: string[], where: string, problems: string[]): void {
  for (const f of fields) {
    if (!isNum(obj[f])) problems.push(`${where}.${f}: should be a number, found ${JSON.stringify(obj[f])}`);
  }
}

/** Checks a list has exactly one item per expected id (and nothing else). */
function checkIds(items: Obj[], key: string, expected: readonly string[], where: string, problems: string[]): void {
  if (items.length !== expected.length) {
    problems.push(`${where}: expected ${expected.length}, found ${items.length}`);
  }
  for (const id of expected) {
    const n = items.filter((it) => it[key] === id).length;
    if (n === 0) problems.push(`${where}: "${id}" is missing`);
    if (n > 1) problems.push(`${where}: "${id}" appears ${n} times`);
  }
  for (const it of items) {
    if (!expected.includes(it[key] as string)) {
      problems.push(`${where}: unknown ${key} ${JSON.stringify(it[key])}`);
    }
  }
}

function getList(data: Obj, path: string[], problems: string[]): Obj[] | null {
  let v: unknown = data;
  for (const p of path) v = isObj(v) ? v[p] : undefined;
  if (!Array.isArray(v) || !v.every(isObj)) {
    problems.push(`${path.join('.')}: should be a list of items`);
    return null;
  }
  return v;
}

function checkDemand(data: Obj, problems: string[]): void {
  const chances = isObj(data.demand) ? data.demand.chances : undefined;
  if (!isObj(chances)) {
    problems.push('demand.chances: missing');
    return;
  }
  checkNumbers(chances, ['slow', 'normal', 'busy'], 'demand.chances', problems);
  const sum = Number(chances.slow) + Number(chances.normal) + Number(chances.busy);
  if (Math.abs(sum - 1) > 1e-9) problems.push(`demand.chances: add up to ${sum}, not 1`);
}

/** Zones that can be bought and so have a land boom rate. */
const BOOM_ZONES = ['R', 'SHO', 'LOT'];

function checkBoomRate(z: Obj, where: string, problems: string[]): void {
  const rate = z.priceRisePerBlockSold;
  if (BOOM_ZONES.includes(z.code as string)) checkNumbers(z, ['priceRisePerBlockSold'], where, problems);
  else if (rate !== null) problems.push(`${where}.priceRisePerBlockSold: should be null, found ${JSON.stringify(rate)}`);
}

function checkZones(data: Obj, problems: string[]): void {
  const zones = getList(data, ['town', 'zones'], problems);
  if (!zones) return;
  checkIds(zones, 'code', ZONE_CODES, 'town.zones', problems);
  let total = 0;
  for (const z of zones) {
    const where = `town.zones[${String(z.code)}]`;
    checkNumbers(z, ['countPerTown'], where, problems);
    if (typeof z.canTake !== 'boolean') problems.push(`${where}.canTake: should be true or false`);
    if (typeof z.canBuild !== 'boolean') problems.push(`${where}.canBuild: should be true or false`);
    for (const f of ['price', 'guards']) {
      if (z[f] !== null && !isNum(z[f])) problems.push(`${where}.${f}: should be a number or null`);
    }
    if (z.canTake === true) checkNumbers(z, ['price', 'guards'], where, problems);
    checkBoomRate(z, where, problems);
    if (isNum(z.countPerTown)) total += z.countPerTown;
  }
  const town = data.town as Obj;
  if (isNum(town.width) && isNum(town.height) && total !== town.width * town.height) {
    problems.push(`town.zones: counts add up to ${total}, but the town has ${town.width * town.height} blocks`);
  }
}

function checkBusinesses(data: Obj, problems: string[]): void {
  const list = getList(data, ['businesses'], problems);
  if (!list) return;
  checkIds(list, 'id', BUSINESS_IDS, 'businesses', problems);
  for (const b of list) checkNumbers(b, BUSINESS_NUMBERS, `businesses[${String(b.id)}]`, problems);
}

function checkFees(data: Obj, problems: string[]): void {
  const levels = getList(data, ['protectionFees', 'levels'], problems);
  if (!levels) return;
  checkIds(levels, 'id', FEE_LEVEL_IDS, 'protectionFees.levels', problems);
  for (const l of levels) {
    checkNumbers(l, ['feePerBlock', 'trustPerBlockPerMonth'], `protectionFees.levels[${String(l.id)}]`, problems);
  }
}

function checkFlags(obj: unknown, fields: string[], where: string, problems: string[]): void {
  if (!isObj(obj)) return; // a missing section is reported elsewhere
  for (const f of fields) {
    if (typeof obj[f] !== 'boolean') problems.push(`${where}.${f}: should be true or false`);
  }
}

/** Rule names the engine knows. Anything else in the sheet would silently do the wrong thing. */
function checkChoice(obj: unknown, field: string, allowed: string, where: string, problems: string[]): void {
  if (isObj(obj) && obj[field] !== allowed) {
    problems.push(`${where}.${field}: should be "${allowed}", found ${JSON.stringify(obj[field])}`);
  }
}

function checkV10Sections(data: Obj, problems: string[]): void {
  checkFlags(data.selling, ['allowed'], 'selling', problems);
  checkFlags(data.converting, ['allowed'], 'converting', problems);
  checkFlags(data.balanceTest, ['variedHabits'], 'balanceTest', problems);
  if (!isObj(data.staffing)) problems.push('staffing: section is missing');
  else checkFlags(data.staffing, ['onOpening'], 'staffing', problems);
  if (!isObj(data.netWorth)) problems.push('netWorth: section is missing');
  checkChoice(data.selling, 'marketDrop', 'undoOneBoom', 'selling', problems);
  checkChoice(data.netWorth, 'emptySpaces', 'saleValue', 'netWorth', problems);
  checkChoice(isObj(data.rival) ? data.rival.v10 : undefined, 'convertWhen', 'afterBuy', 'rival.v10', problems);

  const v10 = isObj(data.rival) ? data.rival.v10 : undefined;
  if (!isObj(v10)) {
    problems.push('rival.v10: section is missing');
    return;
  }
  checkNumbers(v10, ['minEarnMonthsToBuild', 'convertMinIncomeGain', 'convertMinEarnMonths'], 'rival.v10', problems);
  checkFlags(v10, ['staffFirst', 'sellsLand'], 'rival.v10', problems);
}

function checkRival(data: Obj, problems: string[]): void {
  const rules = getList(data, ['rival', 'rules'], problems);
  if (!rules) return;
  for (const [i, r] of rules.entries()) {
    const where = `rival.rules[${i}]`;
    checkNumbers(r, ['priority'], where, problems);
    if (r.threshold !== null && !isNum(r.threshold)) problems.push(`${where}.threshold: should be a number or null`);
  }
}

export function validateGameData(raw: unknown): string[] {
  const problems: string[] = [];
  if (!isObj(raw)) return ['the file is not a JSON object'];

  if (typeof raw.version !== 'string') problems.push('version: should be text');
  if (isObj(raw.start) && !FEE_LEVEL_IDS.includes(raw.start.feeLevel as never)) {
    problems.push(`start.feeLevel: should be one of ${FEE_LEVEL_IDS.join(', ')}, found ${JSON.stringify(raw.start.feeLevel)}`);
  }
  if (isObj(raw.turnOrder) && typeof raw.turnOrder.coinFlip !== 'boolean') {
    problems.push('turnOrder.coinFlip: should be true or false');
  }

  for (const [section, fields] of Object.entries(SECTION_NUMBERS)) {
    const obj = raw[section];
    if (!isObj(obj)) problems.push(`${section}: section is missing`);
    else checkNumbers(obj, fields, section, problems);
  }

  checkDemand(raw, problems);
  checkZones(raw, problems);
  checkBusinesses(raw, problems);
  checkFees(raw, problems);
  checkRival(raw, problems);
  checkV10Sections(raw, problems);
  problems.push(...validateFights(raw));
  problems.push(...validateS4(raw));
  problems.push(...validateGrey(raw));
  return problems;
}

/**
 * Things that don't stop the game but are probably mistakes in the sheet.
 * Assumes the data already passed validateGameData.
 */
export function findDataWarnings(data: {
  start: { hqValue: number };
  land: { priceRisePerBlockSold: number };
  town: { zones: { code: string; price: number | null; priceRisePerBlockSold: number | null }[] };
}): string[] {
  const warnings: string[] = [];
  // start.hqValue is the source of truth; the HQ zone's price is a reference copy.
  const hq = data.town.zones.find((z) => z.code === 'HQ');
  if (hq && hq.price !== data.start.hqValue) {
    warnings.push(
      `HQ zone price (${hq.price}) differs from start.hqValue (${data.start.hqValue}); the game uses start.hqValue`,
    );
  }
  // The sheet holds the Empty-space rate twice; the game uses the zone's.
  const lot = data.town.zones.find((z) => z.code === 'LOT');
  if (lot && lot.priceRisePerBlockSold !== data.land.priceRisePerBlockSold) {
    warnings.push(
      `Empty space boom rate (${lot.priceRisePerBlockSold}) differs from land.priceRisePerBlockSold (${data.land.priceRisePerBlockSold}); the game uses the zone's rate`,
    );
  }
  return warnings;
}
