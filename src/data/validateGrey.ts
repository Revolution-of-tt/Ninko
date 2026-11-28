// Checks the v16 grey-block bonus (GDD v3.3 §5): `greyBonus` = zone code of a grey block → business id
// → income multiplier (a number ≥ 1). The section is optional (missing = no grey bonus).
// Returns problems in plain words (empty list = all good).

import { BUSINESS_IDS, ZONE_CODES } from './types';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

export function validateGrey(raw: Obj): string[] {
  const problems: string[] = [];
  const g = raw.greyBonus;
  if (g === undefined) return problems;
  if (!isObj(g)) return ['greyBonus: should be { zone code: { business id: multiplier } }'];
  for (const [zone, list] of Object.entries(g)) {
    if (!ZONE_CODES.includes(zone as never)) {
      problems.push(`greyBonus.${zone}: not a zone code`);
      continue;
    }
    if (!isObj(list)) {
      problems.push(`greyBonus.${zone}: should be { business id: multiplier }`);
      continue;
    }
    for (const [biz, mult] of Object.entries(list)) {
      if (!BUSINESS_IDS.includes(biz as never)) problems.push(`greyBonus.${zone}.${biz}: not a business type`);
      else if (typeof mult !== 'number' || !Number.isFinite(mult) || mult < 1) {
        problems.push(`greyBonus.${zone}.${biz}: should be a multiplier of 1 or more, found ${JSON.stringify(mult)}`);
      }
    }
  }
  if (raw.greyBonusRule !== undefined && typeof raw.greyBonusRule !== 'string') problems.push('greyBonusRule: should be text');
  return problems;
}
