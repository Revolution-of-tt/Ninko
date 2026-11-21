// What the Fight panel and the "Attack…" button show (GDD v3.0 §23 "v3.0 additions").
// Every number comes from the engine or the data file; this only turns them into words.

import type { GameData } from '../../data';
import {
  availableGangMembers,
  defenseOf,
  fightLosses,
  fightsStarted,
  fightTrustCost,
  formatYen,
  isNearVillage,
  lootEstimate,
  nextFightSuspicion,
  orderFight,
  previewMove,
  whyNoFightThisMonth,
  whyNotTarget,
  winChance,
  type GameState,
  type MovePreview,
} from '../../engine';
import { moveLabel } from './ownBlockView';
import { businessName, zoneTileName } from './words';

/** UI only (not a game rule): the slider goes up to your available gang members + this many hires. */
export const MAX_EXTRA_HIRES = 10;
/** UI only: win chance colours (designer's choice for S3). */
const GREEN_FROM = 0.6;
const AMBER_FROM = 0.4;

const HIRE = { hireMissing: true };

/** "Attack…" on a rival block, or the reason it can't be attacked now. null = not a rival block. */
export function raidOption(state: GameState, blockId: string, data: GameData): { ok: boolean; reason: string | null } | null {
  const block = state.town.blocks.find((b) => b.id === blockId);
  if (!block || block.owner !== 'rival' || !data.fights.enabled) return null;
  const reason = whyNotTarget(state, 'player', blockId, data) ?? whyNoFightThisMonth(state, 'player', data);
  return { ok: reason === null, reason };
}

export type ChanceColour = 'green' | 'amber' | 'red';

export interface FightPanelView {
  title: string;
  /** "2 staff + 1.5 × 1 free = 3.5" */
  defense: string;
  available: number;
  max: number;
  hires: number;
  /** "hire 2 more · ¥400 each", or null. */
  hireText: string | null;
  chance: number;
  chanceText: string;
  colour: ChanceColour;
  costLine: string;
  /** S5a: behind the cost line's "?". */
  costNote: string;
  ifWin: string;
  losses: string;
  secretNote: string;
  /** S5a: behind the Defense "?". */
  defenseNote: string;
  preview: MovePreview;
  confirmLabel: string;
}

const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
const count = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function chanceColour(chance: number): ChanceColour {
  return chance >= GREEN_FROM ? 'green' : chance >= AMBER_FROM ? 'amber' : 'red';
}

export function fightPanelView(state: GameState, blockId: string, fighters: number, data: GameData): FightPanelView {
  const f = data.fights;
  const block = state.town.blocks.find((b) => b.id === blockId)!;
  const what = block.business ? businessName(block.business.type, data) : zoneTileName(block.zone, data);
  const d = defenseOf(state, block, data);
  const guardWord = block.business ? 'staff' : d.guards === 1 ? 'guard' : 'guards';
  const available = Math.max(0, availableGangMembers(state, 'player', data));
  const hires = Math.max(0, fighters - available);
  const hireEach = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;
  const chance = winChance(fighters, d.defense, data);

  const trustParts = [`Trust −${f.trustAtt}`];
  if (block.zone === 'R' && f.villageRaidTrust) trustParts.push(`−${f.villageRaidTrust} Village`);
  if (block.zone === 'SHO' && f.shopsRaidTrust) trustParts.push(`−${f.shopsRaidTrust} Shops`);
  if (isNearVillage(state, block) && f.nearVillageTrust) trustParts.push(`−${f.nearVillageTrust} next to a Village`);
  const trust = fightTrustCost(state, block, data);
  const nth = fightsStarted(state, 'player') + 1;
  const costLine = [`${formatYen(f.prepCost)} × ${fighters}`, `Suspicion +${nextFightSuspicion(state, 'player', data)}`, `Trust −${trust}`].join(' · ');
  // S5a: the why behind the cost line sits in a "?".
  const costNote = `Suspicion: your ${ordinal(nth)} fight. Trust: ${trustParts.join(' ')}.`;

  const until = state.month + 1 + f.closeMonths;
  const defenders = d.guards + d.free;
  const win = fightLosses(true, fighters, defenders, data);
  const lose = fightLosses(false, fighters, defenders, data);
  const preview = previewMove(state, 'player', orderFight(state, 'player', blockId, fighters, data, HIRE));

  return {
    title: `Attack ${block.id} · ${what} (rival)`,
    defense: `${count(d.guards)} ${guardWord} + ${f.response} × ${d.free} free = ${count(d.defense)}`,
    available,
    max: Math.max(1, available + MAX_EXTRA_HIRES),
    hires,
    hireText: hires > 0 ? `hire ${hires} more · ${formatYen(hireEach)} each` : null,
    chance,
    chanceText: `${Math.round(chance * 100)}%`,
    colour: chanceColour(chance),
    costLine,
    costNote,
    ifWin: `Win: loot ~${formatYen(lootEstimate(state, block, data))} · closed until month ${until}`,
    losses: `Lost if you win: you ${win.attackers}, they ${win.defenders} · if you lose: you ${lose.attackers}, they ${lose.defenders}`,
    secretNote: `Secret until Street Life · they may still hire. Loot = this month's takings; closed ${f.closeMonths} months. Losses: if nothing changes.`,
    defenseNote: 'Counted when the fight happens at the end of the month.',
    preview,
    confirmLabel: moveLabel(`Order the attack`, preview),
  };
}
