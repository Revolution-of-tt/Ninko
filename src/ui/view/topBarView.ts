// What the top bar shows (screens.md §3). Rival cash is never included.

import type { GameData } from '../../data';
import { forecast, formatYen, netWorth, workingGangMembers, type GameState, type Owner } from '../../engine';
import { gangSummary } from './words';

export interface TopBarView {
  monthText: string;
  cash: string;
  /** e.g. "¥4,061 left this month" (month-end cash; cash can dip below ¥0 while planning). */
  leftThisMonth: string;
  netWorth: string;
  trust: number;
  trustMax: number;
  suspicion: number;
  raidAt: number;
  suspicionWarning: boolean;
  gang: string;
  rivalNetWorth: string;
  rivalGang: string;
}

function gang(state: GameState, owner: Owner, data: GameData): string {
  return gangSummary(workingGangMembers(state.town, owner, data), state.families[owner].gangMembers);
}

export function topBarView(state: GameState, data: GameData): TopBarView {
  const you = state.families.player;
  const month = Math.min(state.month, data.game.months);
  return {
    monthText: `Month ${month} of ${data.game.months}`,
    cash: formatYen(you.cash),
    leftThisMonth: `${formatYen(forecast(state, 'player', data).cashAtMonthEnd)} left this month`,
    netWorth: formatYen(netWorth(you)),
    trust: Math.round(you.trust),
    trustMax: data.trust.max,
    suspicion: Math.round(you.suspicion),
    raidAt: data.suspicion.raidAt,
    suspicionWarning: you.suspicion >= data.suspicion.warnAt,
    gang: gang(state, 'player', data),
    rivalNetWorth: formatYen(netWorth(state.families.rival)),
    rivalGang: gang(state, 'rival', data),
  };
}
