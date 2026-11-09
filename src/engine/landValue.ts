// What land is worth: the sale price of an Empty space, book values, and the one Net Worth
// function used everywhere (top bar, Month Report, End screen, winner, balance report).

import type { GameData } from '../data';
import { blockPrice } from './blockRules';
import type { GameState } from './state';
import type { Block, Owner, Town } from './town';

type Market = Pick<GameState, 'netBlocksBought' | 'soloEconomy'>;

/** What an owned Empty space would fetch now, counted in Net Worth (no market drop). */
export function saleValue(block: Block, state: Market, data: GameData): number {
  return blockPrice(block, data, state) * (1 - data.selling.agentFee);
}

/**
 * The cash a sale pays. The market drops one step first, then the seller gets this block's
 * price less the agent fee. A block sold in the month it was bought pays back the price paid
 * less the fee (designer decision, 2026-11-09), so no order of buying and selling within a
 * month can make money.
 */
export function salePrice(block: Block, state: Market & Pick<GameState, 'month'>, data: GameData): number {
  if (block.bought?.month === state.month) return block.bought.bookValue * (1 - data.selling.agentFee);
  return saleValue(block, { ...state, netBlocksBought: state.netBlocksBought - 1 }, data);
}

/** The value of the family's land as counted in Net Worth: Empty spaces at sale value, the rest at book. */
export function landWorth(state: GameState, owner: Owner, data: GameData): number {
  let total = state.families[owner].startingLand;
  for (const b of state.town.blocks) {
    if (b.owner !== owner) continue;
    if (b.zone === 'LOT') total += saleValue(b, state, data);
    else total += b.bought?.bookValue ?? 0;
  }
  return total;
}

/** Cash + land (Empty spaces at sale value) + business value. */
export function netWorth(state: GameState, owner: Owner, data: GameData): number {
  const f = state.families[owner];
  return f.cash + landWorth(state, owner, data) + f.businessValue;
}

/**
 * How much the family's Empty spaces changed in sale value this month because land prices
 * moved (anyone's purchases and sales). Blocks bought this month count from the price paid.
 */
export function emptySpaceBoom(state: GameState, owner: Owner, data: GameData, netAtLastReport: number): number {
  const before = { ...state, netBlocksBought: netAtLastReport };
  let total = 0;
  for (const b of state.town.blocks) {
    if (b.owner !== owner || b.zone !== 'LOT') continue;
    const was = b.bought?.month === state.month ? b.bought.bookValue * (1 - data.selling.agentFee) : saleValue(b, before, data);
    total += saleValue(b, state, data) - was;
  }
  return total;
}

/** Month end: bought blocks grow, except those bought this month. */
export function growBookValues(town: Town, owner: Owner, month: number, data: GameData): Town {
  const growth = 1 + data.land.valueGrowthPerMonth;
  return {
    ...town,
    blocks: town.blocks.map((b) =>
      b.owner === owner && b.bought && b.bought.month < month
        ? { ...b, bought: { ...b.bought, bookValue: b.bought.bookValue * growth } }
        : b,
    ),
  };
}
