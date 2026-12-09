import type { GameData } from '../../data';
import { formatYen, isActiveTownBlock, saleValue, type GameState, type Owner } from '../../engine';
import { businessName } from './words';

export interface MonthCause {
  label: string;
  marker?: string;
  blocks?: string[];
  rivalAction?: boolean;
}

/** Positive gaps mean the rival is ahead. Read the month-end books before next payday. */
export function monthScore(state: GameState) {
  const reports = state.lastReports!;
  const rival = reports.rival;
  const player = reports.player;
  const lastRival = state.history.rival.at(-2);
  const lastPlayer = state.history.player.at(-2);
  const gap = Math.round(rival.netWorth) - Math.round(player.netWorth);
  const previous = lastRival && lastPlayer ? Math.round(lastRival.netWorth) - Math.round(lastPlayer.netWorth) : null;
  const change = previous === null ? null : gap - previous;
  const leadChanged = previous !== null && previous * gap < 0;
  const heading = gap === 0 ? 'Tied' : `${gap > 0 ? 'Behind' : 'Ahead by'} ${formatYen(Math.abs(gap))}`;
  const trend = change === null ? 'Opening score'
    : change === 0 ? 'Gap unchanged'
    : `${change < 0 ? 'Gained' : 'Lost'} ${formatYen(Math.abs(change))} on the rival this month`;
  return { gap, previous, change, leadChanged, heading, trend };
}

export function monthCause(state: GameState, data: GameData): MonthCause {
  const { player, rival } = state.lastReports!;
  const { change, gap } = monthScore(state);
  const netIncome = (report: typeof player) => report.income.total + report.keptIncome - report.salaries;
  const income = netIncome(rival) - netIncome(player);
  const land = rival.emptySpaceBoom - player.emptySpaceBoom;
  const raid = (player.raid?.valueLost ?? 0) - (rival.raid?.valueLost ?? 0);
  const fights = state.fightLog.filter(fight => fight.month === player.month && fight.won && fight.loot > 0);
  const loot = fights.reduce((amount, fight) => amount + (fight.attacker === 'rival' ? fight.loot : -fight.loot), 0);
  const buildCosts = (report: typeof player) => report.log.flatMap(entry => {
    if (entry.kind !== 'build' && entry.kind !== 'convert') return [];
    const type = entry.kind === 'build' ? entry.business : entry.to;
    const oldCost = entry.kind === 'convert' ? data.businesses.find(b => b.id === entry.from)!.buildCost : 0;
    const newCost = data.businesses.find(b => b.id === type)!.buildCost;
    const valueAdded = (newCost - oldCost) * data.land.businessValueShareOfBuildCost;
    return [{ blockId: entry.blockId, type, amount: entry.cost - valueAdded }];
  });
  const playerBuilds = buildCosts(player);
  const rivalBuilds = buildCosts(rival);
  const sumCosts = (builds: ReturnType<typeof buildCosts>) => builds.reduce((sum, build) => sum + build.amount, 0);
  const construction = sumCosts(playerBuilds) - sumCosts(rivalBuilds);
  const direction = Math.sign(change ?? gap);
  const drivers = [
    { kind: 'income', amount: income },
    { kind: 'land', amount: land },
    { kind: 'raid', amount: raid },
    { kind: 'fight', amount: loot },
    { kind: 'construction', amount: construction },
  ];
  if (change !== null) drivers.push({ kind: 'other', amount: change - income - land - raid - loot - construction });
  const main = drivers.sort((a, b) => (b.amount - a.amount) * direction)[0];
  if (main.amount * direction < 1) return { label: 'Neither side gained ground this month' };
  const side: Owner = main.amount > 0 ? 'rival' : 'player';
  const report = state.lastReports![side];
  const who = side === 'rival' ? 'Rival' : 'You';

  if (main.kind === 'income') {
    const previous = state.history[side].at(-2)?.income;
    const newShop = report.income.rent > 0 && report.income.shopBlocks > (previous?.shopBlocks ?? 0)
      ? report.log.find(entry => entry.kind === 'buy' && state.town.blocks.some(b => b.id === entry.blockId
        && b.zone === 'SHO' && b.owner === side && isActiveTownBlock(b, report.month)))
      : undefined;
    if (newShop?.kind === 'buy') {
      return { label: `${who} earned more · Shops at ${newShop.blockId} paid rent`, blocks: [newShop.blockId], marker: 'Rent income', rivalAction: side === 'rival' };
    }
    const previousSites = new Set(previous?.businesses.map(b => b.blockId));
    const opening = report.income.businesses.filter(b => !previousSites.has(b.blockId)).sort((a, b) => b.amount - a.amount)[0];
    if (opening) {
      const name = businessName(opening.type, data);
      return { label: `${who} earned more · ${name} at ${opening.blockId} started paying`, blocks: [opening.blockId], marker: 'Started earning', rivalAction: side === 'rival' };
    }
    return { label: `${who} earned more after wages` };
  }

  if (main.kind === 'land') {
    const previousMarket = state.history.player.at(-2)?.netBlocksBought ?? 0;
    if (player.netBlocksBought === previousMarket) return { label: 'Land purchases and sales moved the gap' };
    const marketUp = player.netBlocksBought > previousMarket;
    const owner = marketUp ? side : side === 'player' ? 'rival' : 'player';
    const oldMarket = { ...state, netBlocksBought: previousMarket };
    const blocks = state.town.blocks.filter(block => block.zone === 'LOT' && block.owner === owner
      && Math.abs(saleValue(block, state, data) - saleValue(block, oldMarket, data)) >= 1).map(b => b.id);
    return {
      label: marketUp ? `${who} gained more from rising land prices` : `${who} lost less as land prices fell`,
      blocks,
      marker: marketUp ? 'Land value ↑' : 'Land value ↓',
    };
  }

  if (main.kind === 'raid') {
    const loss = side === 'rival' ? player.raid! : rival.raid!;
    return { label: `Police seized the ${businessName(loss.type, data)} at ${loss.blockId}`, blocks: [loss.blockId], marker: 'Police raid' };
  }

  if (main.kind === 'construction') {
    const builds = construction > 0 ? playerBuilds : rivalBuilds;
    const build = builds.sort((a, b) => b.amount - a.amount)[0];
    return {
      label: `${construction > 0 ? 'You invested' : 'Rival invested'} in construction · ${build.blockId} ${businessName(build.type, data)}`,
      blocks: [build.blockId],
      marker: 'Construction cost',
      rivalAction: construction < 0,
    };
  }

  const fight = main.kind === 'fight' && fights.find(entry => entry.attacker === side);
  if (fight) {
    return { label: `${who} took loot at ${fight.targetId}`, blocks: [fight.targetId], marker: 'Fight won', rivalAction: side === 'rival' };
  }

  return { label: 'Spending and other asset changes moved the gap' };
}
