"""Monte Carlo: how the demand model changes luck, risk and balance (v1.6 rules)."""
import random, statistics as st
S = dict(cash=10000, members=6, trust=50, heat=10, recruit=300, upkeep=100, cool=5, bribe=2000, bribe_esc=0.5,
         bribe_drop=25, land_g=0.02, biz_val=0.7, unsafe=70, unsafe_mult=0.5, hq_guard=2, hq_value=5000, trust_eff=0.2, start_R=2)
price = dict(R=1500, SHO=4000, LOT=1000); guard = dict(R=1, SHO=2, LOT=1)
fee = {'L': (250, 1), 'M': (400, 0), 'H': (600, -1)}; rent = 900
B = {'stall': (500, 0, 1, 400, 0, 1, 0, .90, 1.10), 'rest': (2500, 1, 1, 900, -2, 2, 1, .85, 1.15),
     'bar': (4000, 1, 2, 1600, 3, 0, 0, .75, 1.30), 'ent': (8000, 2, 3, 3600, 7, -3, 0, .65, 1.40),
     'gam': (12000, 2, 4, 6100, 15, -8, -1, .50, 1.60)}
HONEST = {1: dict(LOT=1, ent=1, fee="L"), 2: dict(fee="L"), 3: dict(LOT=1, stall=1, fee="L"), 4: dict(LOT=1, bar=1, fee="L"),
          5: dict(R=1, LOT=1, rest=1, fee="L"), 6: dict(LOT=1, stall=1, fee="L"), 7: dict(LOT=1, ent=1, fee="L"),
          8: dict(LOT=1, rest=1, fee="L"), 9: dict(LOT=1, bar=1, fee="L"), 10: dict(fee="L"), 11: dict(R=1, LOT=1, bar=1, fee="L"), 12: dict(fee="L")}
GREEDY = {1: dict(R=1, LOT=1, bar=1, fee="M"), 2: dict(LOT=1, bar=1, fee="H"), 3: dict(LOT=1, rest=1, fee="H"), 4: dict(LOT=1, rest=1, fee="H"),
          5: dict(fee="H"), 6: dict(fee="H"), 7: dict(LOT=1, gam=1, fee="M"), 8: dict(LOT=1, bar=1, fee="H"), 9: dict(fee="H", bribe=1),
          10: dict(LOT=1, gam=1, fee="H"), 11: dict(LOT=1, ent=1, fee="H"), 12: dict(fee="H", bribe=1)}
MODELS = ["expected", "per business", "per type", "town · separate swings", "town · same swing"]

def roll():  # 0 slow, 1 normal, 2 busy
    r = random.random(); return 0 if r < .25 else (2 if r >= .75 else 1)
def mult(b, state, model):
    if model == "expected": return .25 * B[b][7] + .5 + .25 * B[b][8]
    if model == "town · same swing": return (.8, 1.0, 1.2)[state]
    return (B[b][7], 1.0, B[b][8])[state]

def run(plan, rolls, model):
    cash, mem, trust, heat = S['cash'], S['members'], S['trust'], S['heat']
    R, SHO, LOT, lv, bcum, bribes = S['start_R'], 0, 0, S['hq_value'] + S['start_R'] * price['R'], 0, 0
    built = {b: [0] * 13 for b in B}; mincash = cash
    for m in range(1, 13):
        a = plan.get(m, {})
        land = a.get('R', 0) * price['R'] + a.get('SHO', 0) * price['SHO'] + a.get('LOT', 0) * price['LOT']
        R += a.get('R', 0); SHO += a.get('SHO', 0); LOT += a.get('LOT', 0)
        bc = sum(a.get(b, 0) * B[b][0] for b in B); tb = sum(a.get(b, 0) * B[b][5] for b in B); bcum += bc
        for b in B: built[b][m] = a.get(b, 0)
        opened = {b: sum(built[b][k] for k in range(1, m + 1) if k <= m - B[b][1]) for b in B}
        total = {b: sum(built[b][1:m + 1]) for b in B}; nb = sum(total.values())
        need = S['hq_guard'] + R + 2 * SHO + (LOT - nb) + sum(total[b] * B[b][2] for b in B)
        rec = max(0, need - mem); mem += rec
        br = a.get('bribe', 0); bcost = br * S['bribe'] * (1 + S['bribe_esc']) ** bribes; bribes += br
        f, ft = fee[a.get('fee', 'M')]
        tm = 1 + (trust - 50) / 50 * S['trust_eff']
        # rolls[m] = dict: per business-instance list / per type / town
        biz_inc = 0
        for b in B:
            for i in range(opened[b]):
                if model == "per business": state = rolls['inst'][m][(b, i)]
                elif model == "per type": state = rolls['type'][m][b]
                else: state = rolls['town'][m]
                biz_inc += B[b][3] * mult(b, state, model)
        inc = (R * f + SHO * rent * (S['unsafe_mult'] if heat > S['unsafe'] else 1) + biz_inc) * tm
        cash = cash - land - bc - rec * S['recruit'] - bcost + inc - mem * S['upkeep']
        mincash = min(mincash, cash)
        heat = min(100, max(0, heat + sum(opened[b] * B[b][4] for b in B) - S['cool'] - br * S['bribe_drop']))
        trust = min(100, max(0, trust + tb + sum(opened[b] * B[b][6] for b in B) + R * ft))
        lv = lv * (1 + S['land_g']) + land
    return cash + lv + bcum * S['biz_val'], mincash

def make_rolls():
    return {'inst': {m: {(b, i): roll() for b in B for i in range(5)} for m in range(13)},
            'type': {m: {b: roll() for b in B} for m in range(13)},
            'town': {m: roll() for m in range(13)}}

random.seed(42); N = 20000
print(f"{'demand model':26}{'Honest NW':>10}{'±':>7}{'Greedy NW':>11}{'±':>7}{'Honest wins':>13}{'H dips <0':>11}{'G dips <0':>11}{'worst G cash':>14}")
for model in MODELS:
    hn, gn, hw, hd, gd, gmin = [], [], 0, 0, 0, []
    for _ in range(1 if model == "expected" else N):
        rl = make_rolls()                         # same rolls for both families (fair head-to-head)
        h, hm = run(HONEST, rl, model)
        # per-business: the rival's businesses roll independently
        g, gm = run(GREEDY, make_rolls() if model == "per business" else rl, model)
        hn.append(h); gn.append(g); hw += h > g; hd += hm < 0; gd += gm < 0; gmin.append(gm)
    n = len(hn)
    sd = lambda x: st.pstdev(x) if len(x) > 1 else 0
    print(f"{model:26}{st.mean(hn):10.0f}{sd(hn):7.0f}{st.mean(gn):11.0f}{sd(gn):7.0f}{hw/n:13.0%}{hd/n:11.0%}{gd/n:11.0%}{min(gmin):14.0f}")

# ---- Reactive player: sees the town roll first (Street Report) and delays spending if it would leave too little cash
def run_reactive(plan, rl, model, buffer_months=1):
    cash, mem, trust, heat = S['cash'], S['members'], S['trust'], S['heat']
    R, SHO, LOT, lv, bcum, bribes = S['start_R'], 0, 0, S['hq_value'] + S['start_R'] * price['R'], 0, 0
    built = {b: [0] * 13 for b in B}; mincash = cash; queue = []
    for m in range(1, 13):
        a = dict(plan.get(m, {})); fee_lvl = a.pop('fee', 'M'); br = a.pop('bribe', 0)
        queue.append(a)
        state = rl['town'][m]
        # expected income this month (player can estimate it from the Street Report)
        opened_now = {b: sum(built[b][k] for k in range(1, m + 1) if k <= m - B[b][1]) for b in B}
        est = (R * fee[fee_lvl][0] + sum(opened_now[b] * B[b][3] * mult(b, state, model) for b in B))
        do = {}
        for q in list(queue):
            cost = q.get('R', 0) * price['R'] + q.get('SHO', 0) * price['SHO'] + q.get('LOT', 0) * price['LOT'] + sum(q.get(b, 0) * (B[b][0] + B[b][2] * S['recruit']) for b in B)
            if cash - cost + est - mem * S['upkeep'] >= buffer_months * mem * S['upkeep']:
                for k, v in q.items(): do[k] = do.get(k, 0) + v
                queue.remove(q); cash -= cost  # reserve
        cash += sum(0 for _ in [])
        # undo the reservation; real spending below
        spent_reserved = sum(do.get('R', 0) * price['R'] for _ in [0]) + do.get('SHO', 0) * price['SHO'] + do.get('LOT', 0) * price['LOT'] + sum(do.get(b, 0) * (B[b][0] + B[b][2] * S['recruit']) for b in B)
        cash += spent_reserved
        land = do.get('R', 0) * price['R'] + do.get('SHO', 0) * price['SHO'] + do.get('LOT', 0) * price['LOT']
        R += do.get('R', 0); SHO += do.get('SHO', 0); LOT += do.get('LOT', 0)
        bc = sum(do.get(b, 0) * B[b][0] for b in B); tb = sum(do.get(b, 0) * B[b][5] for b in B); bcum += bc
        for b in B: built[b][m] = do.get(b, 0)
        opened = {b: sum(built[b][k] for k in range(1, m + 1) if k <= m - B[b][1]) for b in B}
        total = {b: sum(built[b][1:m + 1]) for b in B}; nb = sum(total.values())
        need = S['hq_guard'] + R + 2 * SHO + (LOT - nb) + sum(total[b] * B[b][2] for b in B)
        rec = max(0, need - mem); mem += rec
        bcost = br * S['bribe'] * (1 + S['bribe_esc']) ** bribes; bribes += br
        tm = 1 + (trust - 50) / 50 * S['trust_eff']
        biz_inc = sum(opened[b] * B[b][3] * mult(b, state, model) for b in B)
        inc = (R * fee[fee_lvl][0] + SHO * rent * (S['unsafe_mult'] if heat > S['unsafe'] else 1) + biz_inc) * tm
        cash = cash - land - bc - rec * S['recruit'] - bcost + inc - mem * S['upkeep']
        mincash = min(mincash, cash)
        heat = min(100, max(0, heat + sum(opened[b] * B[b][4] for b in B) - S['cool'] - br * S['bribe_drop']))
        trust = min(100, max(0, trust + tb + sum(opened[b] * B[b][6] for b in B) + R * fee[fee_lvl][1]))
        lv = lv * (1 + S['land_g']) + land
    return cash + lv + bcum * S['biz_val'], mincash

print("\nReactive players (see the town roll first, keep 1 month of salaries in reserve, delay spending otherwise):")
print(f"{'demand model':26}{'Honest NW':>10}{'±':>7}{'Greedy NW':>11}{'±':>7}{'Honest wins':>13}{'H dips <0':>11}{'G dips <0':>11}")
for model in ["town · separate swings", "town · same swing"]:
    random.seed(7); hn, gn, hw, hd, gd = [], [], 0, 0, 0
    for _ in range(N):
        rl = make_rolls()
        h, hm = run_reactive(HONEST, rl, model); g, gm = run_reactive(GREEDY, rl, model)
        hn.append(h); gn.append(g); hw += h > g; hd += hm < 0; gd += gm < 0
    print(f"{model:26}{st.mean(hn):10.0f}{st.pstdev(hn):7.0f}{st.mean(gn):11.0f}{st.pstdev(gn):7.0f}{hw/N:13.0%}{hd/N:11.1%}{gd/N:11.1%}")

# ---- How much does a single bad month hurt each style? (town · separate swings)
print("\nOne Slow month at month 10 vs one Busy month at month 10 (everything else Normal):")
for name, plan in [("Honest", HONEST), ("Greedy", GREEDY)]:
    out = []
    for st_ in (0, 1, 2):
        rl = {'town': {m: 1 for m in range(13)}}; rl['town'][10] = st_
        out.append(run(plan, rl, "town · separate swings")[0])
    print(f"  {name}: Slow {out[0]-out[1]:+.0f}  Busy {out[2]-out[1]:+.0f}  (vs all-Normal year {out[1]:.0f})")
