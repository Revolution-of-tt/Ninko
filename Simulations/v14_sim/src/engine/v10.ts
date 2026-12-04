// v10 rule switches (simulation copy only). Defaults = v9 behaviour, so with nothing set
// the engine plays exactly like the shipped game.
import type { GameData } from '../data';

export interface V10Rules {
  /** Sell owned Empty spaces (with or without a business) back to the market. */
  sell: boolean;
  /** Estate agent fee taken from the sale price. */
  sellAgentFee: number;
  /** Market price drop on every sale: land index × (1 − this), applied BEFORE the sale price. */
  sellMarketDrop: number;
  /** true: a sale undoes exactly one purchase's boom (index ÷ (1 + rise)); overrides sellMarketDrop. */
  sellDropMatchesBoom: boolean;
  /** Refuse selling a block in the month it was bought. */
  sellNotSameMonth: boolean;
  /** Change a business into another. */
  convert: boolean;
  /** Demolition fee = this share of the OLD business's build cost. */
  demolishFeeShare: number;
  /** Extra months before construction of the new business starts. */
  demolishMonths: number;
  /** Empty space with no business (incl. under construction when staffOnOpen) needs no guard. */
  noGuardEmpty: boolean;
  /** Businesses are built without staff; they only open (earn, make Suspicion) once staffed. */
  staffOnOpen: boolean;
  /** Net Worth counts bought land at 'book' (price paid ×1.02/month) or 'market' (current sale value). */
  landValuation: 'book' | 'market';
  // Rival extras
  rivalConvert: boolean;
  /** Convert only if the new business earns at least this × the old one. */
  rivalConvertMinGain: number;
  /** Convert only if the new business will earn for at least this many months before the end. */
  rivalConvertMinMonths: number;
  /** 'beforeBuy' = try converting before buying new land; 'afterBuy' = only when nothing to buy. */
  rivalConvertWhen: 'beforeBuy' | 'afterBuy';
  /** Rival skips building/buying when fewer than this many months are left for a business to open+earn (0 = off). */
  rivalBuildMinMonths: number;
  /** Land boom rate per zone code (overrides land.priceRisePerBlockSold), e.g. { R: 0.03, SHO: 0.03 }. */
  zoneBoom: Record<string, number>;
  /** Suspicion per owned Village block per month (e.g. -1). */
  villageSuspicion: number;
  /** Business income bonus per owned Shops block (e.g. 0.05 = +5%). */
  shopBusinessBonus: number;
}

export const V10_DEFAULTS: V10Rules = {
  sell: false,
  sellAgentFee: 0.03,
  sellMarketDrop: 0.05,
  sellDropMatchesBoom: true,
  sellNotSameMonth: false,
  convert: false,
  demolishFeeShare: 0,
  demolishMonths: 0,
  noGuardEmpty: false,
  staffOnOpen: false,
  landValuation: 'book',
  rivalConvert: false,
  rivalConvertMinGain: 2,
  rivalConvertMinMonths: 3,
  rivalConvertWhen: 'afterBuy',
  rivalBuildMinMonths: 0,
  zoneBoom: {},
  villageSuspicion: 0,
  shopBusinessBonus: 0,
};

const cache = new WeakMap<object, V10Rules>();
export function rules(data: GameData): V10Rules {
  let r = cache.get(data);
  if (!r) {
    const d = data as unknown as Record<string, any>;
    const fromSections: Partial<V10Rules> = {};
    // v10 data contract (export_game_data_v10.py): read the new sections when present.
    if (d.selling) Object.assign(fromSections, { sell: d.selling.allowed, sellAgentFee: d.selling.agentFee, sellDropMatchesBoom: d.selling.marketDrop === 'undoOneBoom' });
    if (d.converting) Object.assign(fromSections, { convert: d.converting.allowed, demolishFeeShare: d.converting.demolishFeeShareOfOldBuildCost, demolishMonths: d.converting.demolishMonths });
    if (d.staffing) fromSections.staffOnOpen = d.staffing.onOpening;
    if (d.netWorth) fromSections.landValuation = d.netWorth.emptySpaces === 'saleValue' ? 'market' : 'book';
    if (d.rival?.v10) Object.assign(fromSections, { rivalConvert: true, rivalConvertMinGain: d.rival.v10.convertMinIncomeGain, rivalConvertMinMonths: d.rival.v10.convertMinEarnMonths, rivalConvertWhen: d.rival.v10.convertWhen, rivalBuildMinMonths: d.rival.v10.minEarnMonthsToBuild });
    if (Array.isArray(d.town?.zones)) {
      const zb: Record<string, number> = {};
      for (const z of d.town.zones) if (typeof z.priceRisePerBlockSold === 'number') zb[z.code] = z.priceRisePerBlockSold;
      if (Object.keys(zb).length) fromSections.zoneBoom = zb;
    }
    if (d.blockEffects) Object.assign(fromSections, { villageSuspicion: d.blockEffects.villageSuspicionPerBlockPerMonth, shopBusinessBonus: d.blockEffects.shopsBusinessIncomeBonusPerBlock });
    r = { ...V10_DEFAULTS, ...fromSections, ...(d.v10 ?? {}) };
    cache.set(data, r);
  }
  return r;
}
