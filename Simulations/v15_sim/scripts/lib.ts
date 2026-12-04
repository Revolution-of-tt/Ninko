import { greyMult as greyMultV14 } from '../src/engine/income';
import { freeOf as freeOfV14 } from '../src/engine/fights';
// Simulation harness for the v10 rule study. Uses the game's own engine (simulation copy).
import base from '../data/game-data.json';
import type { GameData } from '../src/data';
import { endMonthSteps, newGame, type GameState, type Owner } from '../src/engine';
import { marketValue } from '../src/engine/orders';
import { ruleBasedTurn, rivalProfile, profileOverride, type Profile } from '../src/engine/rival';
import { createRng } from '../src/engine';
import { rules, type V10Rules } from '../src/engine/v10';

export type Patch = Record<string, unknown>;

/** Deep copy of the v9 data with patches. Keys: dot paths ("start.cash"), "biz.gam.buildCost",
 *  "zone.LOT.price", "zone.LOT.countPerTown", "v10.sell" … and "scale.buildCost" etc. */
export function makeData(patch: Patch = {}, from: unknown = base): GameData {
  const d = JSON.parse(JSON.stringify(from)) as GameData & { v10?: Partial<V10Rules> };
  if (from === base || !d.v10) d.v10 = {};
  for (const [key, value] of Object.entries(patch)) {
    const parts = key.split('.');
    if (parts[0] === 'biz') {
      const b = d.businesses.find((x) => x.id === parts[1])!;
      (b as unknown as Record<string, unknown>)[parts[2]] = value;
    } else if (parts[0] === 'zone') {
      const z = d.town.zones.find((x) => x.code === parts[1])!;
      (z as unknown as Record<string, unknown>)[parts[2]] = value;
    } else if (parts[0] === 'scale') {
      // scale.buildCost / scale.landPrice / scale.income: multiply every business or zone
      const k = Number(value);
      if (parts[1] === 'buildCost') d.businesses.forEach((b) => (b.buildCost = Math.round(b.buildCost * k)));
      if (parts[1] === 'income') d.businesses.forEach((b) => (b.incomePerMonth = Math.round(b.incomePerMonth * k)));
      if (parts[1] === 'landPrice')
        d.town.zones.forEach((z) => { if (z.canTake && z.price) z.price = Math.round(z.price * k); });
    } else {
      let o = d as unknown as Record<string, unknown>;
      for (const p of parts.slice(0, -1)) o = o[p] as Record<string, unknown>;
      o[parts[parts.length - 1]] = value;
    }
  }
  return d;
}

/** Net Worth with the chosen land valuation. */
export function nw(s: GameState, who: Owner, data: GameData): number {
  const f = s.families[who];
  const cl = (f as unknown as { contractsLeft?: number }).contractsLeft ?? 0;
  if (rules(data).landValuation === 'book') return f.cash + f.landValue + f.businessValue + cl;
  // market: replace each bought Empty space's book value by its market value
  let adj = 0;
  for (const b of s.town.blocks) {
    if (b.owner === who && b.zone === 'LOT' && b.bookValue !== undefined) adj += marketValue(s, b.id, data) - b.bookValue;
  }
  return f.cash + f.landValue + f.businessValue + adj + cl;
}

export interface GameStats {
  first: Owner;
  winner: Owner | 'draw';
  nw: Record<Owner, number>;
  fillMonth: number | null;
  monthsFull: number;
  lost: Record<Owner, string | null>;
  builds: Record<Owner, Record<string, number>>;
  denFirstMonth: Record<Owner, number | null>;
  converts: Record<Owner, number>;
  sales: Record<Owner, number>;
  bought: Record<Owner, number>;
  minCash: Record<Owner, number>;
  raids: Record<Owner, number>;
  nwByMonth: Record<Owner, number[]>;
  /** Share of takeable blocks owned after both families planned, per month. */
  ownedShare: number[];
  zoneBuys: Record<Owner, { R: number[]; SHO: number[] }>;
  /** v11 fights */
  fightLog: import('../src/engine/fights').FightRecord[];
  raidMonths: Record<Owner, number[]>;
  /** v14: end-of-game gang members, free gang members, Trust, bribes, top Suspicion, converts to restaurants. */
  /** v14 Step 4: months in which stalls were built; stalls converted away; stalls standing at the end. */
  /** v14 Step 4: businesses at the end that sit next to a grey block of their type (data.greyProbe ?? data.greyBonus). */
  greyBiz?: Record<Owner, number>;
  stallMonths?: Record<Owner, number[]>; stallConverted?: Record<Owner, number>; stallsEnd?: Record<Owner, number>;
  end?: Record<Owner, { gang: number; free: number; trust: number; bribes: number; suspMax: number; feeL: number }>;
}

const takeableCodes = (data: GameData) => new Set(data.town.zones.filter((z) => z.canTake).map((z) => z.code));

/** One game. Each family plays by a profile (default: the rival's rules). */
export type Policy = (s: GameState, data: GameData) => GameState;
export function playGame(seed: number, data: GameData, profiles: Partial<Record<Owner, Profile>> = {}, policy?: Policy): GameStats {
  const takeable = takeableCodes(data);
  const full = (s: GameState) => !s.town.blocks.some((b) => b.owner === null && takeable.has(b.zone));
  let s = newGame({ seed, data });
  // newGame already played a first-moving rival with the default profile. If the rival has a
  // custom profile we can't redo it, so custom rival profiles are only used from month 2.
  const first = s.firstMover;
  let fillMonth: number | null = null;
  let monthsFull = 0;
  const ownedShare: number[] = [];
  const minCash: Record<Owner, number> = { player: Infinity, rival: Infinity };
  // Rival turns inside endMonth use the default rival profile, so a custom rival profile is
  // played here by swapping roles: we only support custom profiles on the 'player' side.
  while (!s.over) {
    s = policy ? policy(s, data) : ruleBasedTurn(s, 'player', data, profiles.player);
    const month = s.month;
    for (const o of ['player', 'rival'] as Owner[]) minCash[o] = Math.min(minCash[o], s.families[o].cash);
    const steps = endMonthSteps(s, data); // beforeResults = both families have planned
    if (full(steps.beforeResults)) { if (fillMonth === null) fillMonth = month; monthsFull++; }
    const tk = steps.beforeResults.town.blocks.filter((b) => takeable.has(b.zone));
    ownedShare.push(tk.filter((b) => b.owner !== null).length / tk.length);
    s = steps.after;
  }
  const out: GameStats = {
    first,
    winner: 'draw',
    nw: { player: nw(s, 'player', data), rival: nw(s, 'rival', data) },
    fillMonth,
    monthsFull,
    lost: { player: s.families.player.lost, rival: s.families.rival.lost },
    builds: { player: {}, rival: {} },
    denFirstMonth: { player: null, rival: null },
    converts: { player: 0, rival: 0 },
    sales: { player: 0, rival: 0 },
    bought: { player: 0, rival: 0 },
    minCash,
    raids: { player: 0, rival: 0 },
    nwByMonth: { player: [], rival: [] },
    ownedShare,
    zoneBuys: { player: { R: [], SHO: [] }, rival: { R: [], SHO: [] } },
    fightLog: s.fightLog ?? [],
    raidMonths: { player: [], rival: [] },
  };
  { const probe = (data as any).greyProbe ?? (data as any).greyBonus;
    out.greyBiz = { player: 0, rival: 0 };
    if (probe) for (const b of s.town.blocks as any[]) if (b.owner && b.business && greyMultV14(s.town, b, b.business.type, { ...(data as any), greyBonus: probe }) > 1) out.greyBiz[b.owner as Owner]++; }
  out.stallMonths = { player: [], rival: [] }; out.stallConverted = { player: 0, rival: 0 };
  out.stallsEnd = { player: s.town.blocks.filter((b: any) => b.owner === 'player' && b.business?.type === 'stall').length, rival: s.town.blocks.filter((b: any) => b.owner === 'rival' && b.business?.type === 'stall').length };
  for (const o of ['player', 'rival'] as Owner[]) {
    for (const rep of s.history[o]) {
      out.nwByMonth[o].push(rep.netWorth);
      ((out as any).cashByMonth ??= { player: [], rival: [] })[o].push(rep.cashAfter);
      ((out as any).incByMonth ??= { player: [], rival: [] })[o].push((rep.income as any).total ?? (rep.income as any).subtotal ?? 0);
      if (rep.raid) { out.raids[o]++; out.raidMonths[o].push(rep.month); }
      for (const e of rep.log) {
        if (e.kind === 'build') {
          out.builds[o][e.business] = (out.builds[o][e.business] ?? 0) + 1;
          if (e.business === 'gam' && out.denFirstMonth[o] === null) out.denFirstMonth[o] = rep.month;
        }
        if (e.kind === 'convert') { out.converts[o]++; if ((e as any).from === 'stall') out.stallConverted![o]++; if ((e as any).to === 'stall') out.stallMonths![o].push(rep.month); }
        if (e.kind === 'build' && e.business === 'stall') out.stallMonths![o].push(rep.month);
        if (e.kind === 'sell') out.sales[o]++;
        if (e.kind === 'buy') {
          out.bought[o]++;
          const z = s.town.blocks.find((b) => b.id === e.blockId)?.zone;
          if (z === 'R' || z === 'SHO') out.zoneBuys[o][z].push(rep.month);
        }
      }
    }
  }
  out.end = { player: { gang: 0, free: 0, trust: 0, bribes: 0, suspMax: 0, feeL: 0 }, rival: { gang: 0, free: 0, trust: 0, bribes: 0, suspMax: 0, feeL: 0 } };
  for (const o of ['player', 'rival'] as Owner[]) {
    const e = out.end[o]; const f = s.families[o];
    e.gang = f.gangMembers; e.free = freeOfV14(s, o, data); e.trust = f.trust;
    for (const rep of s.history[o]) { e.suspMax = Math.max(e.suspMax, (rep as any).suspicion ?? (rep as any).suspicionAfter ?? 0); for (const x of rep.log) if (x.kind === 'bribe') e.bribes++; }
  }
  (out as any).contracts = { player: ((s.families.player as any).contracts ?? []).length, rival: ((s.families.rival as any).contracts ?? []).length };
  const { player: p, rival: r } = s.families;
  if (p.lost && !r.lost) out.winner = 'rival';
  else if (r.lost && !p.lost) out.winner = 'player';
  else if (p.lost && r.lost) out.winner = 'rival';
  else out.winner = out.nw.player > out.nw.rival ? 'player' : out.nw.player < out.nw.rival ? 'rival' : 'draw';
  return out;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export interface Summary {
  games: number;
  firstWin: number;
  playerWin: number;
  fillMonth: number;
  filledShare: number;
  monthsFull: number;
  nwFirst: number;
  nwSecond: number;
  nwPlayer: number;
  nwRival: number;
  lossShare: number;
  playerLossShare: number;
  densPerFamily: number;
  denFirstMonth: number;
  venuesPerFamily: number;
  convertsPerFamily: number;
  salesPlayer: number;
  boughtPerFamily: number;
  raidsPerFamily: number;
  stallsPerFamily: number;
  restPerFamily: number;
  barsPerFamily: number;
  /** Month by which 90% of takeable blocks are owned (avg; months+1 if never). */
  month90: number;
  ownedAt12: number;
  ownedAtEnd: number;
  villagesBought: number;
  villageMonth: number;
  shopsBought: number;
  shopMonth: number;
}

export function summarize(games: GameStats[]): Summary {
  const n = games.length;
  const both = (f: (g: GameStats, o: Owner) => number) => avg(games.flatMap((g) => [f(g, 'player'), f(g, 'rival')]));
  const filled = games.filter((g) => g.fillMonth !== null);
  const denMonths = games.flatMap((g) => [g.denFirstMonth.player, g.denFirstMonth.rival]).filter((m): m is number => m !== null);
  return {
    games: n,
    firstWin: games.filter((g) => g.winner === g.first).length / n,
    playerWin: games.filter((g) => g.winner === 'player').length / n,
    fillMonth: avg(filled.map((g) => g.fillMonth!)),
    filledShare: filled.length / n,
    monthsFull: avg(games.map((g) => g.monthsFull)),
    nwFirst: avg(games.map((g) => g.nw[g.first])),
    nwSecond: avg(games.map((g) => g.nw[g.first === 'player' ? 'rival' : 'player'])),
    nwPlayer: avg(games.map((g) => g.nw.player)),
    nwRival: avg(games.map((g) => g.nw.rival)),
    lossShare: games.filter((g) => g.lost.player || g.lost.rival).length / n,
    playerLossShare: games.filter((g) => g.lost.player).length / n,
    densPerFamily: both((g, o) => g.builds[o].gam ?? 0),
    denFirstMonth: avg(denMonths),
    venuesPerFamily: both((g, o) => g.builds[o].ent ?? 0),
    convertsPerFamily: both((g, o) => g.converts[o]),
    salesPlayer: avg(games.map((g) => g.sales.player)),
    boughtPerFamily: both((g, o) => g.bought[o]),
    raidsPerFamily: both((g, o) => g.raids[o]),
    stallsPerFamily: both((g, o) => g.builds[o].stall ?? 0),
    restPerFamily: both((g, o) => g.builds[o].rest ?? 0),
    barsPerFamily: both((g, o) => g.builds[o].bar ?? 0),
    month90: avg(games.map((g) => { const i = g.ownedShare.findIndex((x) => x >= 0.9); return i < 0 ? g.ownedShare.length + 1 : i + 1; })),
    ownedAt12: avg(games.map((g) => g.ownedShare[Math.min(11, g.ownedShare.length - 1)])),
    ownedAtEnd: avg(games.map((g) => g.ownedShare[g.ownedShare.length - 1])),
    villagesBought: both((g, o) => g.zoneBuys[o].R.length),
    villageMonth: avg(games.flatMap((g) => [...g.zoneBuys.player.R, ...g.zoneBuys.rival.R])),
    shopsBought: both((g, o) => g.zoneBuys[o].SHO.length),
    shopMonth: avg(games.flatMap((g) => [...g.zoneBuys.player.SHO, ...g.zoneBuys.rival.SHO])),
  };
}

export function run(data: GameData, n: number, profiles: Partial<Record<Owner, Profile>> = {}, seed0 = 1, noise = false): Summary {
  const games: GameStats[] = [];
  for (let i = 0; i < n; i++) {
    if (noise) {
      // Each family gets slightly different habits this game (like two different players).
      const rng = createRng(777000 + seed0 + i);
      for (const o of ['player', 'rival'] as Owner[]) {
        const base = o === 'player' && profiles.player ? profiles.player : rivalProfile(data);
        profileOverride[o] = { ...base, reserveMonths: base.reserveMonths - 0.5 + rng.next(), bribeAt: base.bribeAt - 5 + Math.floor(rng.next() * 11) };
      }
      games.push(playGame(seed0 + i, data, { player: profileOverride.player }));
      delete profileOverride.player; delete profileOverride.rival;
    } else games.push(playGame(seed0 + i, data, profiles));
  }
  return summarize(games);
}

export function profile(data: GameData, change: Partial<Profile> = {}): Profile {
  return { ...rivalProfile(data), ...change };
}

export const fmt = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—');
export const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
export const yen = (x: number) => (Number.isFinite(x) ? `¥${Math.round(x).toLocaleString('en-US')}` : '—');
