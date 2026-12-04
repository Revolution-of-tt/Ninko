import { fightData, games, FP } from './flib';
const data = fightData({});
const q = (xs: number[], p: number) => { const a = [...xs].sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))]; };
for (const [k, fp] of Object.entries({ mirror: undefined, peaceful: FP.peaceful, 'raider+2': { ...FP.raider, keepFree: 2 } } as any)) {
  const gs = games(data, 400, fp ? { player: fp as any } : {});
  const m9 = gs.map((g) => g.nwByMonth.rival[8]);
  const fin = gs.map((g) => g.nw.rival);
  const st = gs.map((g) => g.builds.rival.stall ?? 0);
  console.log(k, 'rival NW m9 p10/50/90', [q(m9, .1), q(m9, .5), q(m9, .9)].map(x => Math.round(x / 1000) + 'k').join('/'),
    '· final', [q(fin, .1), q(fin, .5), q(fin, .9)].map(x => Math.round(x / 1000) + 'k').join('/'),
    '· stalls built avg', (st.reduce((a, b) => a + b, 0) / st.length).toFixed(2), '· builds', JSON.stringify(Object.fromEntries(['stall','rest','bar','ent','gam'].map(b=>[b,(gs.reduce((a,g)=>a+(g.builds.rival[b]??0),0)/gs.length).toFixed(2)]))));
}
