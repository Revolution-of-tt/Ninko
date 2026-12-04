import random
exec(open('proto2.py').read().split('# payback table')[0])
B['gam']=(12000,2,4,6100,15,-8,-1,0.5,1.6); B['ent']=(8000,2,3,3600,7,-3,0,0.65,1.4)
def feasible(o,plan):
    R=sum(p.get('R',0) for p in plan.values()); S_=sum(p.get('SHO',0) for p in plan.values())
    lots=sum(p.get('LOT',0) for p in plan.values())
    if R>2 or S_>1 or lots>9: return False
    return all(x[1]>=0 and x[4]<100 and x[3]>0 for x in o)
def rand_plan(style):
    plan={}; lots=0
    for m in range(1,13):
        a={}
        a['fee']= 'L' if style=='honest' else random.choice(['H','M','M'])
        r=random.random()
        if r<0.15: a['R']=1
        elif r<0.22: a['SHO']=1
        biz = ['stall','rest','bar','ent'] + (['gam','gam'] if style=='greedy' else [])
        if style=='greedy': biz=['bar','ent','gam','gam','rest']
        if random.random()<0.6 and m<=11:
            a['LOT']=1; a[random.choice(biz)]=1
        if style=='greedy' and random.random()<0.25: a['bribe']=1
        plan[m]=a
    return plan
random.seed(1)
for style in ('honest','greedy'):
    best=None
    for i in range(40000):
        p=rand_plan(style); o=run(p,'',show=False)
        if feasible(o,p) and (best is None or o[-1][2]>best[0]): best=(o[-1][2],p,o)
    print(style, round(best[0]), "trust",round(best[2][-1][3]),"heat",round(best[2][-1][4]))
    for m in range(1,13): print(" ",m,best[1][m], round(best[2][m-1][1]))
