from fight_sim import *
import itertools
P = [pol('Peaceful'), pol('Guarded', reserve=3, retaliate=True), pol('Raider', reserve=4, attack=True, threshold=.6)]
base=dict(prep=200, heat_att=20, takeover_keeps_biz=False)
print("mode     home resp steal | R>P   G>R   P>G   fights(R)")
for mode in ('raid','takeover'):
    for home, resp, steal in itertools.product((1.2,1.35,1.5),(0.5,0.75,1.0),(0.5,1.0)):
        if mode=='takeover' and steal==1.0: continue
        FR.update(base, home=home, response=resp, steal_months=steal)
        import io,contextlib
        W=tournament(P, mode, n=400, show=False)
        rp,gr,pg=W['Raider']['Peaceful'],W['Guarded']['Raider'],W['Peaceful']['Guarded']
        tri = "  <- triangle" if rp>.55 and gr>.55 and pg>.55 else ""
        print(f"{mode:8} {home:4} {resp:4} {steal:5} | {rp:4.0%}  {gr:4.0%}  {pg:4.0%}{tri}")
