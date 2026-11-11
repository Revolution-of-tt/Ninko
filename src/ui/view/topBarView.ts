// What the top bar shows (screens.md §3). Rival cash is never included.

import type { GameData } from '../../data';
import { formatYen, netWorth, workingGangMembers, type GameState, type Owner } from '../../engine';
import { freeJump } from './fightTextView';
import { gangSummary } from './words';

export interface TopBarView {
  monthText: string;
  cash: string;
  netWorth: string;
  trust: number;
  trustMax: number;
  suspicion: number;
  raidAt: number;
  suspicionWarning: boolean;
  gang: string;
  rivalNetWorth: string;
  rivalGang: string;
  /** "+5 this month" when the rival's free gang members rose since the end of last month, else null. */
  rivalFreeJump: string | null;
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
    netWorth: formatYen(netWorth(state, 'player', data)),
    trust: Math.round(you.trust),
    trustMax: data.trust.max,
    suspicion: Math.round(you.suspicion),
    raidAt: data.suspicion.raidAt,
    suspicionWarning: you.suspicion >= data.suspicion.warnAt,
    gang: gang(state, 'player', data),
    rivalNetWorth: formatYen(netWorth(state, 'rival', data)),
    rivalGang: gang(state, 'rival', data),
    rivalFreeJump: freeJump(state, 'rival', data) > 0 ? `+${freeJump(state, 'rival', data)} this month` : null,
  };
}
