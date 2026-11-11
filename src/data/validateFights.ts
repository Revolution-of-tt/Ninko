// Checks the Stage 2 `fights` section (data v13). Plain-word problems, empty list = all good.

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const FIGHT_NUMBERS = [
  'home', 'sharpness', 'response', 'prepCost', 'suspAtt', 'suspAttStep', 'suspDef', 'trustAtt',
  'winLossAtt', 'winLossDef', 'loseLossAtt', 'loseLossDef', 'closeMonths', 'maxPerMonth', 'firstMonth',
  'villageRaidTrust', 'shopsRaidTrust', 'nearVillageTrust', 'cooldownMonths',
];
const FIGHT_FLAGS = ['enabled', 'townTargets'];
const SHARES = ['winLossAtt', 'winLossDef', 'loseLossAtt', 'loseLossDef'];

const RIVAL_NUMBERS = [
  'strikeBackChance', 'weakAt', 'minChance', 'minSwing', 'minEdge', 'matchMax', 'baseChest',
  'trustFloor', 'maxSuspicion', 'reserveMonths',
];
const RIVAL_FLAGS = ['matchLowest2', 'townTargets', 'dismissAbove'];
const RULE_TEXTS = ['targets', 'order', 'defense', 'winChance', 'resolve', 'losses', 'won', 'costs', 'rival'];

function numbers(obj: Obj, fields: string[], where: string, problems: string[]): void {
  for (const f of fields) {
    if (!isNum(obj[f])) problems.push(`${where}.${f}: should be a number, found ${JSON.stringify(obj[f])}`);
  }
}

function flags(obj: Obj, fields: string[], where: string, problems: string[]): void {
  for (const f of fields) {
    if (typeof obj[f] !== 'boolean') problems.push(`${where}.${f}: should be true or false`);
  }
}

export function validateFights(raw: Obj): string[] {
  const problems: string[] = [];
  const f = raw.fights;
  if (!isObj(f)) return ['fights: section is missing'];
  numbers(f, FIGHT_NUMBERS, 'fights', problems);
  flags(f, FIGHT_FLAGS, 'fights', problems);
  for (const s of SHARES) {
    if (isNum(f[s]) && (f[s] < 0 || f[s] > 1)) problems.push(`fights.${s}: should be between 0 and 1, found ${f[s]}`);
  }
  // Settings the engine supports only one value of (other values were tested in the sims, not built).
  if (f.stealMode !== 'payday') problems.push(`fights.stealMode: should be "payday", found ${JSON.stringify(f.stealMode)}`);
  if (isNum(f.cooldownMonths) && f.cooldownMonths !== 0) problems.push(`fights.cooldownMonths: only 0 is supported, found ${f.cooldownMonths}`);
  if (isNum(f.maxPerMonth) && (!Number.isInteger(f.maxPerMonth) || f.maxPerMonth < 1)) {
    problems.push(`fights.maxPerMonth: should be a whole number ≥ 1, found ${f.maxPerMonth}`);
  }

  const r = f.rival;
  if (!isObj(r)) problems.push('fights.rival: section is missing');
  else {
    numbers(r, RIVAL_NUMBERS, 'fights.rival', problems);
    flags(r, RIVAL_FLAGS, 'fights.rival', problems);
    if (r.style !== 'rival') problems.push(`fights.rival.style: should be "rival", found ${JSON.stringify(r.style)}`);
  }

  const t = f.rules;
  if (!isObj(t)) problems.push('fights.rules: section is missing');
  else for (const k of RULE_TEXTS) if (typeof t[k] !== 'string') problems.push(`fights.rules.${k}: should be text`);
  return problems;
}
