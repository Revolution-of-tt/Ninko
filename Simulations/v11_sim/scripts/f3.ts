import { fightData, games } from './flib';
const cfg = JSON.parse(process.argv[2] ?? '{}');
const data = fightData(cfg);
const gs = games(data, Number(process.env.N ?? 600));
const st = { first: { att: 0, won: 0, tgt: {} as Record<string, number>, monthSum: 0 }, second: { att: 0, won: 0, tgt: {} as Record<string, number>, monthSum: 0 } };
let firstEntM1 = 0, secondEntM1 = 0, noFightFirst = 0, nf = 0;
for (const g of gs) {
  for (const f of g.fightLog.filter((x) => !x.cancelled)) {
    const k = f.attacker === g.first ? 'first' : 'second';
    st[k].att++; if (f.won) st[k].won++; st[k].tgt[f.target] = (st[k].tgt[f.target] ?? 0) + 1; st[k].monthSum += f.month;
  }
  if (!g.fightLog.some((f) => !f.cancelled)) { nf++; if (g.winner === g.first) noFightFirst++; }
}
const n = gs.length;
for (const k of ['first', 'second'] as const) console.log(k, 'attacks/game', (st[k].att / n).toFixed(2), 'won', (st[k].won / st[k].att * 100).toFixed(0) + '%', 'avg month', (st[k].monthSum / st[k].att).toFixed(1), JSON.stringify(Object.fromEntries(Object.entries(st[k].tgt).map(([a, b]) => [a, +(b / n).toFixed(2)]))));
console.log('games without fights', nf, 'first-mover win in those', (noFightFirst / Math.max(1, nf) * 100).toFixed(0) + '%');
// NW gap by month
const by = Array(18).fill(0);
for (const g of gs) { const sec = g.first === 'player' ? 'rival' : 'player'; g.nwByMonth[g.first].forEach((v, i) => (by[i] += (v - g.nwByMonth[sec][i]) / n)); }
console.log('avg NW first − second by month', by.map((x) => Math.round(x / 100) / 10 + 'k').join(' '));
