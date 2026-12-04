import fight_sim as fs
from fight_sim import *
# Adaptive family: reads the rival's visible free members each month (uses the visibility rule)
_orig_econ = fs.economy
def economy2(f, m, shared):
    if f.p.get('adaptive'):
        r = f.rival
        threat = max(0, r.free())
        weak = threat <= 1 and m >= 2
        f.p['reserve'] = 4 if weak else min(5, threat)       # build a squad if the rival is weak, else match its spare fighters
        f.p['attack'] = weak                                  # strike only when the rival can't respond
    _orig_econ(f, m, shared)
fs.economy = economy2
_orig_play = fs.play
def play2(pa, pb, mode='raid'):
    import random
    a, b = Fam('A', dict(pa)), Fam('B', dict(pb)); a.rival, b.rival = b, a; shared = {'SHO': SHO_TOTAL}
    for m in range(1, 13):
        order = [a, b] if random.random() < .5 else [b, a]
        for f in order: fs.economy(f, m, shared)
        for f in order: fs.fight(f, f.rival, m, mode)
        for f in (a, b): fs.month_end(f, m)
        for f in (a, b):
            if f.cash < 0 or f.trust <= 0: f.dead = True
    sc = lambda f: -1e9 if getattr(f, 'dead', False) else f.nw()
    return a, b, sc(a), sc(b)
fs.play = play2
P = [pol('Peaceful'), pol('Guarded', reserve=3, retaliate=True), pol('Raider', reserve=4, attack=True, threshold=.6),
     dict(pol('Adaptive', retaliate=True), adaptive=True)]
FR.update(prep=200, heat_att=20, takeover_keeps_biz=False, home=1.35, response=0.75, steal_months=1.0)
fs.tournament(P, 'raid', n=1000)
FR.update(home=1.5)
fs.tournament(P, 'takeover', n=1000)
