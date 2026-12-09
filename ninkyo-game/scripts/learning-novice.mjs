// Run from ninkyo-game with node scripts/learning-novice.mjs.
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const e = await server.ssrLoadModule('/src/engine/index.ts');
  const { gameData: data } = await server.ssrLoadModule('/src/data/index.ts');
  const results = [];
  for (let seed = 1; seed <= 20; seed++) {
    let s = e.newGame({ seed, tier: 1, data });
    let hasEarned = false;
    let lastLeader = 0;
    let comebacks = 0;
    const moves = [];
    while (!s.over) {
      const month = s.month;
      const apply = move => {
        const r = e.runMove(s, 'player', move, data, { hireMissing: true });
        if (r.ok) s = r.state;
        return r.ok;
      };
      apply({ kind: 'staffAll' });
      const payday = e.forecast(s, 'player', data);
      hasEarned ||= s.town.blocks.some(b => b.owner === 'player' && b.business?.staffed
        && e.isOpen(b, month, data)) && payday.income > payday.salaries;
      const behind = e.netWorth(s, 'player', data) < e.netWorth(s, 'rival', data);
      const reserve = Math.max(1500, payday.salaries * (hasEarned && behind ? 1 : 2));
      if (s.families.player.suspicion >= 75) apply({ kind: 'bribe' });
      const free = s.town.blocks.filter(b => !b.owner);
      const lots = free.filter(b => b.zone === 'LOT').sort((a,b) => Number(b.bonus) - Number(a.bonus));
      let candidates = [];
      if (month === 1 && lots.length) {
        candidates.push({ kind: 'buyBuild', blockId: lots[0].id, type: 'bar' });
      } else if (hasEarned || !s.town.blocks.some(b => b.owner === 'player' && b.business)) {
        const types = hasEarned ? ['bar', 'rest', 'stall'] : ['bar'];
        for (const b of lots.slice(0, 3)) {
          for (const type of types) {
            const payback = e.paybackMonths(s, 'player', b, type, data);
            if (payback && payback <= data.game.months - month + 1)
              candidates.push({ kind: 'buyBuild', blockId: b.id, type });
          }
        }
        if (hasEarned && month < data.game.months) {
          for (const b of free.filter(b => b.zone === 'SHO').slice(0, 2))
            candidates.push({ kind: 'buy', blockId: b.id });
        }
      }
      let best, bestScore = 0;
      for (const move of candidates) {
        const preview = e.previewAction(s, move, data);
        if (!preview.ok || preview.after.cash < reserve || preview.after.suspicionNext >= 80) continue;
        const score = preview.change.incomePerMonth / Math.max(1, -preview.change.cash);
        if (score > bestScore) { best = move; bestScore = score; }
      }
      if (best && apply(best)) moves.push([month, best.blockId, best.type ?? 'shops']);
      s = e.endMonth(s, data);
      const leader = Math.sign(e.netWorth(s, 'player', data) - e.netWorth(s, 'rival', data));
      if (leader > 0 && lastLeader < 0) comebacks++;
      if (leader) lastLeader = leader;
    }
    results.push({ seed, outcome: e.gameResult(s, data).outcome, comebacks, moves,
      player: Math.round(e.netWorth(s, 'player', data)), rival: Math.round(e.netWorth(s, 'rival', data)) });
  }
  console.log(JSON.stringify({ seed6: results[5], wins: results.filter(r => r.outcome === 'win').length,
    losses: results.filter(r => r.outcome === 'lose').length,
    comebackGames: results.filter(r => r.comebacks > 0).length,
    closeGames: results.filter(r => Math.abs(r.player - r.rival) <= r.player * .2).length }));
} finally {
  await server.close();
}
