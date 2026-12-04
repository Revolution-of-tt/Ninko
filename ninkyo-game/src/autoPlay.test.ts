// Auto-play: 100 full games with random moves (legal and illegal, incl. Sell, Convert, Staff, Fight, Guard) under
// the real rules (coin flip, rival, land boom, random demand). Stage 2: the rival fights by its own rules (GDD §10)
// and the random player also orders fights (random legal ones and random illegal tries). Checks for crashes, impossible states,
// broken numbers, and that every screen's text helper copes with every state.

import { describe, expect, it } from 'vitest';
import { BUSINESS_IDS, FEE_LEVEL_IDS, gameData as data, type BusinessId, type FeeLevelId } from './data';
import {
  bribeAction,
  buildAction,
  cancelFightOrder,
  orderFight,
  randomFightOrder,
  reguardAction,
  buyAndBuildAction,
  buyBlockAction,
  checkInvariants,
  fullGameProblems,
  lockProblems,
  convertAction,
  createRng,
  dismissAction,
  endMonthSteps,
  forecast,
  gameResult,
  netWorth,
  newGame,
  recruitAction,
  sellAction,
  setFeeLevelAction,
  staffAction,
  type ActionResult,
  type GameState,
  type Rng,
} from './engine';
import { streetLifeSettings } from './ui/animationSettings';
import { blockPanelView, buildPreview } from './ui/view/blockPanelView';
import { convertPreview } from './ui/view/ownBlockView';
import { coinFlipView } from './ui/view/coinFlipView';
import { endView } from './ui/view/endView';
import { monthReportView, streetReportView } from './ui/view/reportsView';
import { streetLifePlan } from './ui/view/streetLifeView';
import { fightPanelView, raidOption } from './ui/view/fightPanelView';
import { fightHistory, fightWhy, freeJump, orderLine } from './ui/view/fightTextView';
import { tileView } from './ui/view/tileView';
import { topBarView } from './ui/view/topBarView';

const GAMES = 100;

interface Tally {
  problems: string[];
  movesTried: number;
  movesDone: number;
  refusals: Map<string, number>;
  endings: Map<string, number>;
  raids: number;
  fights: number;
  rivalFights: number;
  fightsWon: number;
  fightsCancelled: number;
  playerNW: number[];
  rivalNW: number[];
  /** Paydays that left the player below ¥0. */
  paydayBelowZero: number;
}

/** Every number in both families must be a real, finite number. */
function brokenNumbers(s: GameState): string[] {
  const out: string[] = [];
  for (const who of ['player', 'rival'] as const) {
    const f = s.families[who];
    for (const [k, v] of Object.entries(f)) {
      if (typeof v === 'number' && !Number.isFinite(v)) out.push(`${who}.${k} = ${v}`);
    }
    if (!Number.isFinite(forecast(s, who, data).income)) out.push(`${who} forecast is not a number`);
  }
  return out;
}

/** One random move: any block, any business, any amount — often illegal on purpose. */
function randomMove(s: GameState, rng: Rng): ActionResult {
  const blocks = s.town.blocks;
  const block = blocks[rng.int(blocks.length)].id;
  const business: BusinessId = BUSINESS_IDS[rng.int(BUSINESS_IDS.length)];
  const hire = { hireMissing: rng.next() < 0.6 };
  const own = blocks.filter((b) => b.owner === 'player' && b.zone === 'LOT');
  const ownBlock = own.length > 0 && rng.next() < 0.8 ? own[rng.int(own.length)].id : block;
  switch (rng.int(14)) {
    case 11:
      return orderFight(s, 'player', block, rng.int(8), data, hire); // any block, 0–7 fighters: often illegal
    case 12:
      return rng.next() < 0.5 ? cancelFightOrder(s, 'player') : reguardAction(s, 'player', block, data, hire);
    case 13:
      return randomFightOrder(s, 'player', data, rng) ?? bribeAction(s, 'player', data);
    case 0:
      return buyBlockAction(s, 'player', block, data, hire);
    case 1:
      return buildAction(s, 'player', block, business, data, hire);
    case 2:
      return buyAndBuildAction(s, 'player', block, business, data, hire);
    case 3:
      return recruitAction(s, 'player', rng.int(4), data); // 0 is illegal on purpose
    case 4: {
      const level = (rng.next() < 0.1 ? 'X' : FEE_LEVEL_IDS[rng.int(3)]) as FeeLevelId;
      return setFeeLevelAction(s, 'player', level, data);
    }
    case 5:
      return bribeAction(s, 'player', data);
    case 6:
      return dismissAction(s, 'player', rng.int(4), data); // 0 or too many is illegal on purpose
    case 7:
      return sellAction(s, 'player', ownBlock, data);
    case 8:
      return convertAction(s, 'player', ownBlock, business, data, hire);
    case 9:
      return staffAction(s, 'player', ownBlock, data, hire);
    default: {
      // Prefer a sensible move now and then: buy + build on a free Empty space.
      const free = blocks.filter((b) => b.owner === null && b.zone === 'LOT');
      if (free.length === 0) return bribeAction(s, 'player', data);
      return buyAndBuildAction(s, 'player', free[rng.int(free.length)].id, business, data, { hireMissing: true });
    }
  }
}

/** Run every screen's text helper on this state; any crash is a problem. */
function screensCope(s: GameState, rng: Rng, t: Tally, where: string) {
  try {
    for (const b of s.town.blocks) tileView(b, s, data);
    topBarView(s, data);
    if (!s.over) {
      streetReportView(s, data);
      const b = s.town.blocks[rng.int(s.town.blocks.length)];
      blockPanelView(s, b.id, data);
      buildPreview(s, b.id, BUSINESS_IDS[rng.int(BUSINESS_IDS.length)], data);
      convertPreview(s, b.id, BUSINESS_IDS[rng.int(BUSINESS_IDS.length)], data);
      if (raidOption(s, b.id, data)?.ok) fightPanelView(s, b.id, 1 + rng.int(12), data);
      orderLine(s, data);
      fightHistory(s, data);
      freeJump(s, 'rival', data);
    }
    if (s.lastReports) monthReportView(s.lastReports.player, data);
    if (s.lastReports) fightWhy(s, s.lastReports.player.month, data);
  } catch (e) {
    t.problems.push(`${where}: a screen crashed: ${(e as Error).message}`);
  }
}

function playGame(seed: number, t: Tally) {
  const rng = createRng(seed * 977 + 1);
  // Every rival tier (S4b): the tier rotates with the seed.
  let s = newGame({ seed, data, tier: ((seed - 1) % data.rivalTiers.tiers.length) + 1 });
  coinFlipView(s, data);
  const say = (msg: string) => t.problems.push(`game ${seed}, month ${s.month}: ${msg}`);

  for (let guard = 0; guard < 50 && !s.over; guard++) {
    const moves = rng.int(9); // 0–8 tries this month
    for (let m = 0; m < moves; m++) {
      const before = JSON.stringify(s);
      t.movesTried++;
      let r: ActionResult;
      try {
        r = randomMove(s, rng);
      } catch (e) {
        say(`a move crashed: ${(e as Error).message}`);
        continue;
      }
      if (JSON.stringify(s) !== before) say('a move changed the old state in place');
      if (!r.ok) {
        const kind = r.error.split(':')[0].replace(/[A-H][1-5]/g, '…').replace(/"[^"]*"/g, '…');
        t.refusals.set(kind, (t.refusals.get(kind) ?? 0) + 1);
        continue;
      }
      t.movesDone++;
      // Cash rule: an allowed move never takes cash below ¥0 or makes a negative balance worse.
      const cashBefore = s.families.player.cash;
      const cashAfter = r.state.families.player.cash;
      if (cashAfter < -1e-6 && cashAfter < cashBefore - 1e-6) {
        say(`an allowed move took cash below ¥0: ${cashBefore.toFixed(0)} → ${cashAfter.toFixed(0)}`);
      }
      s = r.state;
      for (const p of [...checkInvariants(s, data, 'planning'), ...brokenNumbers(s)]) say(p);
    }

    const logged = s.fightLog.length;
    const steps = endMonthSteps(s, data);
    for (const p of checkInvariants(steps.planned, data, 'planning')) say(`after the rival's turn: ${p}`);
    for (const f of steps.beforeResults.fightLog.slice(logged)) {
      if (f.cancelled) t.fightsCancelled++;
      else if (f.attacker === 'rival') t.rivalFights++;
      else t.fights++;
      if (f.won) t.fightsWon++;
    }
    s = steps.after;
    if (!s.over && s.families.player.cash < 0) t.paydayBelowZero++;
    for (const p of [...checkInvariants(s, data, 'resolved'), ...lockProblems(s, data), ...brokenNumbers(s)]) say(p);
    for (const p of fullGameProblems(steps.planned, data)) say(`after both planned: ${p}`);
    if (s.lastReports?.player.raid) t.raids++;
    try {
      streetLifePlan(steps.beforeResults, s, streetLifeSettings, data);
    } catch (e) {
      say(`Street Life crashed: ${(e as Error).message}`);
    }
    screensCope(s, rng, t, `game ${seed}, month ${s.month}`);
  }

  const result = gameResult(s, data);
  if (!s.over || !result) return say('the game never ended');
  const months = s.history.player.length;
  if (months !== result.month) say(`history has ${months} months but the game ended in month ${result.month}`);
  if (!result.early && months !== data.game.months) say(`a full game should have ${data.game.months} months`);
  endView(s, data);
  const key = result.reason === 'netWorth' ? result.outcome : `${result.lostBy} ${result.reason}`;
  t.endings.set(key, (t.endings.get(key) ?? 0) + 1);
  t.playerNW.push(netWorth(s, 'player', data));
  t.rivalNW.push(netWorth(s, 'rival', data));
}

describe(`auto-play: ${GAMES} games with random moves`, () => {
  const t: Tally = { problems: [], movesTried: 0, movesDone: 0, refusals: new Map(), endings: new Map(), raids: 0, fights: 0, rivalFights: 0, fightsWon: 0, fightsCancelled: 0, playerNW: [], rivalNW: [], paydayBelowZero: 0 };
  for (let seed = 1; seed <= GAMES; seed++) playGame(seed, t);
  const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);

  it('prints a summary', () => {
    console.log(
      [
        `\n=== Auto-play: ${GAMES} games, random moves vs the rival ===`,
        `Moves tried: ${t.movesTried} · done: ${t.movesDone} · refused: ${t.movesTried - t.movesDone}`,
        `Refused because: ${[...t.refusals].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n})`).join(' · ')}`,
        `Endings: ${[...t.endings].map(([k, n]) => `${k} ${n}`).join(' · ')}`,
        `Avg Net Worth: random player ¥${avg(t.playerNW).toLocaleString('en-US')} · rival ¥${avg(t.rivalNW).toLocaleString('en-US')}`,
        `Police raids on the random player: ${t.raids}`,
        `Fights: player ${t.fights} · rival ${t.rivalFights} (${t.fightsWon} won in all) · cancelled: ${t.fightsCancelled}`,
        `Paydays that left the player below ¥0: ${t.paydayBelowZero}`,
        `Problems found: ${t.problems.length}`,
      ].join('\n'),
    );
  });

  it('finds no crashes, impossible states or broken numbers', () => {
    expect(t.problems.slice(0, 20)).toEqual([]);
  });

  it('every game ended properly', () => {
    expect([...t.endings.values()].reduce((a, b) => a + b, 0)).toBe(GAMES);
  });
});
