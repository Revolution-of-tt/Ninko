// v11 fight-sim harness: data with a `fights` section, games with fight stats.
import { readFileSync } from 'fs';
import type { GameData } from '../src/data';
import type { Owner } from '../src/engine';
import { createRng } from '../src/engine';
import { FIGHT_PEACEFUL, FIGHT_RIVAL, type FightProfile } from '../src/engine/fights';
import { profileOverride, rivalProfile, type Profile } from '../src/engine/rival';
import { makeData, playGame, summarize, type GameStats, type Patch } from './lib';

export const RAW = JSON.parse(readFileSync(process.env.DATA ?? '/tmp/exp12.json', 'utf8'));

/** v12 data + a fights section (enabled) + optional patches. */
export function fightData(fights: Record<string, unknown> = {}, patch: Patch = {}, enabled = true): GameData {
  const raw = JSON.parse(JSON.stringify(RAW));
  if (enabled) raw.fights = { ...(raw.fights ?? {}), enabled: true, ...fights, rival: { ...(raw.fights?.rival ?? {}), ...((fights as any).rival ?? {}) } };
  else delete raw.fights;
  return makeData(patch, raw);
}

export const FP = {
  peaceful: FIGHT_PEACEFUL,
  rival: FIGHT_RIVAL,
  guarded: { ...FIGHT_PEACEFUL, style: 'guarded', keepFree: 3, dismissAbove: true } as FightProfile,
  raider: { ...FIGHT_PEACEFUL, style: 'raider', minChance: 0.55, dismissAbove: true, maxSuspicion: 75 } as FightProfile,
  townRaider: { ...FIGHT_PEACEFUL, style: 'raider', minChance: 0.55, dismissAbove: true, townTargets: true, trustFloor: 30, maxSuspicion: 75 } as FightProfile,
  adaptive: { ...FIGHT_PEACEFUL, style: 'adaptive', matchMax: 5, matchLowest2: false, dismissAbove: true, minChance: 0.55, weakAt: 1 } as FightProfile,
};

/** Profiles: player side may differ; rival side = rival economy + given fight profile. */
export function games(data: GameData, n: number, fp: { player?: FightProfile; rival?: FightProfile } = {}, eco: Partial<Profile> = {}, seed0 = 1, noise = true): GameStats[] {
  const out: GameStats[] = [];
  for (let i = 0; i < n; i++) {
    const rng = createRng(777000 + seed0 + i);
    for (const o of ['player', 'rival'] as Owner[]) {
      const base = { ...rivalProfile(data), ...(o === 'player' ? eco : {}) };
      const fight = (o === 'player' ? fp.player : fp.rival) ?? base.fight;
      const reserveMonths = noise ? base.reserveMonths - 0.5 + rng.next() : base.reserveMonths;
      const bribeAt = noise ? base.bribeAt - 5 + Math.floor(rng.next() * 11) : base.bribeAt;
      profileOverride[o] = { ...base, reserveMonths, bribeAt, fight };
    }
    out.push(playGame(seed0 + i, data, { player: profileOverride.player }));
    delete profileOverride.player; delete profileOverride.rival;
  }
  return out;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function fsum(gs: GameStats[]) {
  const n = gs.length;
  const base = summarize(gs);
  const all = gs.flatMap((g) => g.fightLog.filter((f) => !f.cancelled));
  const by = (who: Owner) => all.filter((f) => f.attacker === who);
  const tgt: Record<string, number> = {};
  for (const f of all) tgt[f.target] = (tgt[f.target] ?? 0) + 1;
  const months: number[] = Array(19).fill(0);
  for (const f of all) months[f.month]++;
  const late = all.filter((f) => f.month >= 13).length;
  return {
    n,
    playerWin: base.playerWin,
    firstWin: base.firstWin,
    fightsPerGame: all.length / n,
    playerAttacks: by('player').length / n,
    rivalAttacks: by('rival').length / n,
    attWinRate: all.length ? all.filter((f) => f.won).length / all.length : NaN,
    lateShare: all.length ? late / all.length : NaN,
    cancelled: gs.flatMap((g) => g.fightLog.filter((f) => f.cancelled)).length / n,
    targets: tgt,
    months,
    swingWon: avg(all.filter((f) => f.won).map((f) => f.swing)),
    stolen: avg(all.filter((f) => f.won).map((f) => f.stolen)),
    fighters: avg(all.map((f) => f.fighters)),
    lost: avg(all.map((f) => f.lostAtt + f.lostDef)),
    policeRaids: base.raidsPerFamily,
    policeRaidsP: avg(gs.map((g) => g.raids.player)),
    policeRaidsR: avg(gs.map((g) => g.raids.rival)),
    lossShare: base.lossShare,
    playerLoss: base.playerLossShare,
    lossReasons: gs.reduce((m, g) => { for (const o of ['player', 'rival'] as Owner[]) if (g.lost[o]) m[`${o}:${g.lost[o]}`] = (m[`${o}:${g.lost[o]}`] ?? 0) + 1; return m; }, {} as Record<string, number>),
    nwP: base.nwPlayer, nwR: base.nwRival,
    nwGap: avg(gs.map((g) => Math.abs(g.nw.player - g.nw.rival))),
    dens: base.densPerFamily,
    densP: avg(gs.map((g) => g.builds.player.gam ?? 0)),
    gamesWithFight: gs.filter((g) => g.fightLog.some((f) => !f.cancelled)).length / n,
  };
}

export const p1 = (x: number) => `${(x * 100).toFixed(1)}%`;
export const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : '—');
export function line(name: string, r: ReturnType<typeof fsum>) {
  return `${name.padEnd(26)} P win ${p1(r.playerWin).padStart(6)} · 1st ${p1(r.firstWin).padStart(6)} · fights ${f2(r.fightsPerGame)} (P ${f2(r.playerAttacks)} R ${f2(r.rivalAttacks)}) · att win ${p1(r.attWinRate)} · late ${p1(r.lateShare)} · police ${f2(r.policeRaidsP)}/${f2(r.policeRaidsR)} · bust ${p1(r.lossShare)} · dens ${f2(r.densP)}/${f2(r.dens)} · gap ¥${Math.round(r.nwGap / 1000)}k`;
}
