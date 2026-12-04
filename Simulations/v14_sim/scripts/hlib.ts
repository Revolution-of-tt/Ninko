// v13: human-benchmark harness. A bot = economy knobs (Profile) + fight knobs (FightProfile), no habit noise
// on the player side (a human is consistent); the rival keeps its usual varied habits.
import { readFileSync } from 'fs';
import { fightData } from './flib';
import type { GameData } from '../src/data';
import { createRng } from '../src/engine';
import { FIGHT_PEACEFUL, type FightProfile } from '../src/engine/fights';
import { profileOverride, rivalProfile, type Profile } from '../src/engine/rival';
import { playGame, type GameStats, type Policy } from './lib';

export interface Bot { eco: Partial<Profile>; fight: Partial<FightProfile>; }
export const botProfile = (data: GameData, b: Bot): Profile =>
  ({ ...rivalProfile(data), ...b.eco, fight: { ...FIGHT_PEACEFUL, ...b.fight } as FightProfile });

/** Rival habit noise as in flib.games (reserve ±0.5, bribe ±5). */
export const NOISE = process.env.RIVALNOISE === '1'; // default: the shipped rival (fixed habits)
/** RIVALBOT=<file.json>:<name> makes the rival play that bot's style (Phase 2 previews). */
const RB = process.env.RIVALBOT ? JSON.parse(readFileSync(process.env.RIVALBOT.split(':')[0], 'utf8'))[process.env.RIVALBOT.split(':')[1]] as Bot : null;
export function setRivalNoise(data: GameData, seed: number, rb: Bot | null = RB) {
  const RB = rb;
  if (RB) {
    const pr = botProfile(data, RB);
    if (process.env.RNOISE === '1') { // v13: the rival's habits vary a little per game (a "personality" roll)
      const rng = createRng(555000 + seed);
      pr.reserveMonths = Math.max(0, pr.reserveMonths - 0.4 + 0.8 * rng.next()); pr.bribeAt = pr.bribeAt - 5 + Math.floor(rng.next() * 11);
    }
    profileOverride.rival = pr; return;
  }
  if (!NOISE) return;
  const rng = createRng(777000 + seed);
  rng.next(); rng.next(); // keep the same draws the rival got in flib.games (player drew first)
  const base = rivalProfile(data);
  profileOverride.rival = { ...base, reserveMonths: base.reserveMonths - 0.5 + rng.next(), bribeAt: base.bribeAt - 5 + Math.floor(rng.next() * 11) };
}
export function botGames(data: GameData, n: number, bot: Bot | null, seed0 = 1, policy?: Policy, rivalBot?: Bot | null): GameStats[] {
  const out: GameStats[] = [];
  const prof = bot ? botProfile(data, bot) : undefined;
  for (let i = 0; i < n; i++) {
    setRivalNoise(data, seed0 + i, rivalBot ?? RB);
    let pp = prof;
    if (process.env.PNOISE === '1') { // v13: players of the same style differ a little from game to game
      const rng = createRng(333000 + seed0 + i); const b0 = prof ?? rivalProfile(data);
      pp = { ...b0, reserveMonths: Math.max(0, b0.reserveMonths - 0.4 + 0.8 * rng.next()), bribeAt: b0.bribeAt - 5 + Math.floor(rng.next() * 11),
        fight: b0.fight ? { ...b0.fight, keepFree: Math.max(0, b0.fight.keepFree + Math.floor(rng.next() * 3) - 1) } : b0.fight };
    }
    out.push(playGame(seed0 + i, data, { player: pp }, policy));
    delete profileOverride.rival;
  }
  return out;
}
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
export function stat(gs: GameStats[]) {
  const n = gs.length;
  const fl = gs.flatMap((g) => g.fightLog.filter((f) => !f.cancelled));
  const pa = fl.filter((f) => f.attacker === 'player'), ra = fl.filter((f) => f.attacker === 'rival');
  return {
    n, win: gs.filter((g) => g.winner === 'player').length / n,
    winFirst: avg(gs.filter((g) => g.first === 'player').map((g) => +(g.winner === 'player'))),
    winSecond: avg(gs.filter((g) => g.first === 'rival').map((g) => +(g.winner === 'player'))),
    nwP: avg(gs.map((g) => g.nw.player)), nwR: avg(gs.map((g) => g.nw.rival)),
    pAtt: pa.length / n, pAttWin: pa.length ? pa.filter((f) => f.won).length / pa.length : NaN,
    rAtt: ra.length / n, rAttWin: ra.length ? ra.filter((f) => f.won).length / ra.length : NaN,
    bustP: gs.filter((g) => g.lost.player).length / n, bustR: gs.filter((g) => g.lost.rival).length / n,
    policeP: avg(gs.map((g) => g.raids.player)), policeR: avg(gs.map((g) => g.raids.rival)),
    margin: avg(gs.map((g) => g.nw.player - g.nw.rival)),
    densP: avg(gs.map((g) => g.builds.player.gam ?? 0)), fights: fl.length / n,
  };
}
export const k = (x: number) => `¥${Math.round(x / 1000)}k`;
export const pc = (x: number) => (Number.isFinite(x) ? `${(x * 100).toFixed(1)}%` : '—');
export function row(name: string, r: ReturnType<typeof stat>) {
  return `${name.padEnd(28)} win ${pc(r.win).padStart(6)} (1st ${pc(r.winFirst)} / 2nd ${pc(r.winSecond)}) · NW P ${k(r.nwP)} R ${k(r.nwR)} · attacks P ${r.pAtt.toFixed(2)} (${pc(r.pAttWin)}) R ${r.rAtt.toFixed(2)} · police ${r.policeP.toFixed(2)}/${r.policeR.toFixed(2)} · bust P ${pc(r.bustP)} R ${pc(r.bustR)}`;
}
export { fightData };
