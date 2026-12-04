import random
exec(open('search.py').read().split('random.seed(1)')[0])
random.seed(7)
def rp():
    plan={}
    for m in range(1,13):
        a={'fee':random.choice(['H','H','M'])}
        r=random.random()
        if r<0.15: a['R']=1
        elif r<0.22: a['SHO']=1
        if random.random()<0.6 and m<=11:
            a['LOT']=1; a[random.choice(['bar','ent','gam','gam','rest'])]=1
        if random.random()<0.3: a['bribe']=1
        plan[m]=a
    return plan
best=None
for i in range(150000):
    p=rp()
    if sum(x.get('gam',0) for x in p.values())<2: continue
    if sum(1 for x in p.values() if x['fee']=='H')<4: continue
    o=run(p,'',show=False)
    if feasible(o,p) and (best is None or o[-1][2]>best[0]): best=(o[-1][2],p,o)
print(round(best[0]))
for m in range(1,13): print(m,best[1][m],[round(v) if isinstance(v,float) else v for v in best[2][m-1][1:5]])
