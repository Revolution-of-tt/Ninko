S = dict(cash=10000, members=6, trust=50, heat=10, recruit=300, upkeep=100,
         cool=5, bribe=2000, bribe_esc=0.5, bribe_drop=25, land_g=0.02, biz_val=0.7,
         rent_unsafe_heat=70, rent_unsafe_mult=0.5, hq_guard=2, hq_value=5000, trust_eff=0.2, start_R=2)
price = dict(R=1500, SHO=4000, LOT=1000); guard = dict(R=1, SHO=2, LOT=1)
fee = {'L':(250, 1, 0.04), 'M':(400, 0, 0.0), 'H':(600, -1, -0.03)}
rent = 900
B = {'stall':(500,0,1,400,0,1,0,0.9,1.1),'rest':(2500,1,1,900,-2,2,1,0.85,1.15),
     'bar':(4000,1,2,1600,3,0,0,0.75,1.3),'ent':(8000,2,3,3600,6,-3,0,0.65,1.4),
     'gam':(12000,2,4,6100,12,-8,-1,0.5,1.6)}
PS,PB=0.25,0.25
ex=lambda b: PS*B[b][7]+(1-PS-PB)+PB*B[b][8]
def run(plan,name,show=True):
    cash=S['cash']; mem=S['members']; trust=S['trust']; heat=S['heat']
    R=S['start_R']; SHO=0; LOT=0; hh=1.0; lv=S['hq_value']+R*price['R']; bcum=0; bribes=0
    built={b:[0]*13 for b in B}; out=[]
    for m in range(1,13):
        a=plan.get(m,{})
        r,s,l=a.get('R',0),a.get('SHO',0),a.get('LOT',0)
        land=r*price['R']+s*price['SHO']+l*price['LOT']; R+=r; SHO+=s; LOT+=l
        bc=sum(a.get(b,0)*B[b][0] for b in B); tb=sum(a.get(b,0)*B[b][5] for b in B); bcum+=bc
        for b in B: built[b][m]=a.get(b,0)
        opened={b:sum(built[b][k] for k in range(1,m+1) if k<=m-B[b][1]) for b in B}
        total={b:sum(built[b][1:m+1]) for b in B}; nb=sum(total.values())
        need=S['hq_guard']+R*guard['R']+SHO*guard['SHO']+(LOT-nb)*guard['LOT']+sum(total[b]*B[b][2] for b in B)
        rec=max(0,need-mem); mem+=rec
        br=a.get('bribe',0); bcost=br*S['bribe']*(1+S['bribe_esc'])**bribes; bribes+=br
        f,ft,fg=fee[a.get('fee','M')]; hh*=(1+fg)
        tm=1+(trust-50)/50*S['trust_eff']
        inc=(R*f*hh + SHO*rent*(S['rent_unsafe_mult'] if heat>S['rent_unsafe_heat'] else 1)
             + sum(opened[b]*B[b][3]*ex(b) for b in B))*tm
        up=mem*S['upkeep']
        cash=cash-land-bc-rec*S['recruit']-bcost+inc-up
        heat=min(100,max(0,heat+sum(opened[b]*B[b][4] for b in B)-S['cool']-br*S['bribe_drop']))
        trust=min(100,max(0,trust+tb+sum(opened[b]*B[b][6] for b in B)+R*ft))
        lv=lv*(1+S['land_g'])+land; nw=cash+lv+bcum*S['biz_val']
        flag=(" !CASH" if cash<0 else "")+(" RAID" if heat>=100 else "")+(" LOSS-TRUST" if trust<=0 else "")
        out.append((m,cash,nw,trust,heat,mem,inc,up,flag))
    if show:
        print(f"\n{name}\nm  cash    NW      trust heat mem  inc    up")
        for o in out: print(f"{o[0]:2} {o[1]:7.0f} {o[2]:7.0f} {o[3]:5.0f} {o[4]:4.0f} {o[5]:3} {o[6]:6.0f} {o[7]:5.0f}{o[8]}")
    return out
# payback table
for b,v in B.items():
    outlay=price['LOT']+v[0]+v[2]*S['recruit']; net=v[3]*ex(b)-v[2]*S['upkeep']
    print(b, "outlay",outlay,"net",round(net),"payback",round(v[1]+outlay/net,1),"heat",v[4])
H={1:dict(R=1,LOT=2,stall=2,fee='L'),2:dict(LOT=1,rest=1,fee='L'),3:dict(R=1,fee='L'),4:dict(LOT=1,rest=1,fee='L'),
   5:dict(SHO=1,fee='L'),6:dict(LOT=1,bar=1,fee='L'),7:dict(LOT=1,bar=1,fee='L'),8:dict(LOT=1,ent=1,fee='L'),
   9:dict(fee='L'),10:dict(LOT=1,ent=1,fee='L'),11:dict(fee='L'),12:dict(fee='L')}
G={1:dict(R=1,LOT=1,bar=1,fee='H'),2:dict(R=1,fee='H'),3:dict(LOT=1,gam=1,fee='H'),4:dict(fee='M'),
   5:dict(fee='M'),6:dict(SHO=1,fee='M'),7:dict(LOT=1,ent=1,fee='M',bribe=1),8:dict(fee='M'),
   9:dict(LOT=1,gam=1,fee='L',bribe=1),10:dict(fee='L'),11:dict(fee='L',bribe=1),12:dict(fee='L')}
run(H,"HONEST"); run(G,"GREEDY")

print("\n===== tuned plans =====")
H={1:dict(R=1,LOT=2,stall=2,fee='L'),2:dict(LOT=1,rest=1,fee='L'),3:dict(R=1,fee='L'),4:dict(LOT=1,rest=1,fee='L'),
   5:dict(SHO=1,fee='L'),6:dict(fee='L'),7:dict(LOT=1,bar=1,fee='L'),8:dict(LOT=1,bar=1,fee='L'),
   9:dict(LOT=1,ent=1,fee='L'),10:dict(fee='L'),11:dict(LOT=1,ent=1,fee='L'),12:dict(fee='L')}
G={1:dict(R=1,LOT=1,bar=1,fee='H'),2:dict(R=1,fee='H'),3:dict(fee='H'),4:dict(LOT=1,gam=1,fee='M'),
   5:dict(fee='M'),6:dict(SHO=1,fee='M'),7:dict(LOT=1,ent=1,fee='M'),8:dict(fee='M',bribe=1),
   9:dict(LOT=1,gam=1,fee='M'),10:dict(fee='M',bribe=1),11:dict(fee='M'),12:dict(fee='M',bribe=1)}
GN={k:{kk:vv for kk,vv in v.items() if kk!='bribe'} for k,v in G.items()}
run(H,"HONEST"); run(G,"GREEDY (bribes)"); run(GN,"GREEDY (no bribes)")
run({},"DO NOTHING")

print("\n===== v3 heat =====")
B['gam']=(12000,2,4,6100,15,-8,-1,0.5,1.6); B['ent']=(8000,2,3,3600,7,-3,0,0.65,1.4)
G={1:dict(R=1,LOT=1,bar=1,fee='H'),2:dict(R=1,fee='H'),3:dict(fee='H'),4:dict(fee='M'),
   5:dict(LOT=1,gam=1,fee='M'),6:dict(fee='M'),7:dict(SHO=1,fee='M'),8:dict(LOT=1,ent=1,fee='M'),
   9:dict(fee='M',bribe=1),10:dict(LOT=1,gam=1,fee='M'),11:dict(fee='M',bribe=1),12:dict(fee='M',bribe=1)}
GN={k:{kk:vv for kk,vv in v.items() if kk!='bribe'} for k,v in G.items()}
run(H,"HONEST"); run(G,"GREEDY (bribes)"); run(GN,"GREEDY (no bribes)")
