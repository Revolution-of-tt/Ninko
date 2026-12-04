"""Ninkyō clash simulation: two families on one map, 12 months, with fights.
Economy numbers = Numbers Sheet v1. Fight rules = proposal being tested."""
import random, math, statistics as st

# ---------- economy (from Numbers Sheet v1) ----------
START_CASH, START_MEM, START_TRUST, START_HEAT = 10000, 6, 50, 10
RECRUIT, UPKEEP, COOL = 300, 100, 5
BRIBE, BRIBE_ESC, BRIBE_DROP = 2000, 0.5, 25
LAND = dict(R=1500, SHO=4000, LOT=1000)
FEE = {'L': (250, 1, 0.04), 'M': (400, 0, 0.0), 'H': (600, -1, -0.03)}
RENT = 900; TRUST_EFF = 0.2; LAND_G = 0.02; BIZ_VAL = 0.7
#            cost  time staff income heat tb  tm  slow busy
BIZ = {'stall': (500, 0, 1, 400, 0, 1, 0, .90, 1.10),
       'rest': (2500, 1, 1, 900, -2, 2, 1, .85, 1.15),
       'bar': (4000, 1, 2, 1600, 3, 0, 0, .75, 1.30),
       'ent': (8000, 2, 3, 3600, 7, -3, 0, .65, 1.40),
       'gam': (12000, 2, 4, 6100, 15, -8, -1, .50, 1.60)}
FREE_R, LOTS_PER_SIDE, SHO_TOTAL = 2, 9, 2

# ---------- fight rules (tunable) ----------
FR = dict(home=1.3, k=2.0, response=0.5,           # defender advantage, sharpness, share of free members who respond
          win_loss_att=0.2, win_loss_def=0.5,       # injured share when attacker wins
          lose_loss_att=0.5, lose_loss_def=0.2,     # injured share when attacker loses
          injury_months=2, close_months=2, steal_months=1.0,
          heat_att=15, heat_def=5, trust_att=4, min_month=3, prep=0, takeover_keeps_biz=True)

def win_chance(att, dfn):
    if att <= 0: return 0.0
    a, d = att ** FR['k'], (FR['home'] * dfn) ** FR['k']
    return a / (a + d)

class Fam:
    def __init__(s, name, pol):
        s.name, s.p = name, pol
        s.cash, s.active, s.inj = START_CASH, START_MEM, []
        s.trust, s.heat, s.R, s.SHO = START_TRUST, START_HEAT, 2, 0
        s.lots = []  # dict(biz, built, closed_until, extra)
        s.land_val = 5000 + 2 * LAND['R']; s.biz_val = 0; s.bribes = 0
        s.fights = s.wins = 0; s.stolen = 0; s.lost_income = 0
    # members
    def required(s):
        return 2 + s.R + 2 * s.SHO + sum((BIZ[l['biz']][2] if l['biz'] else 1) + l['extra'] for l in s.lots)
    def free(s): return s.active - s.required()
    def total_members(s): return s.active + sum(n for n, _ in s.inj)
    def upkeep(s): return s.total_members() * UPKEEP
    def nw(s): return s.cash + s.land_val + s.biz_val
    def fee(s, m):
        return s.p['fee'](m) if callable(s.p['fee']) else s.p['fee']

def hire(f, n):
    f.cash -= n * RECRUIT; f.active += n

def economy(f, m, shared):
    reserve_cash = 2 * f.upkeep()
    # 1) bribe if hot
    if f.heat >= 70:
        c = BRIBE * (1 + BRIBE_ESC) ** f.bribes
        if f.cash - c >= reserve_cash:
            f.cash -= c; f.bribes += 1; f.heat = max(0, f.heat - BRIBE_DROP)
    # 2) build best affordable business on a new lot
    if len(f.lots) < LOTS_PER_SIDE and m <= 11:
        allowed = f.p['biz']
        gam_n = sum(1 for l in f.lots if l['biz'] == 'gam')
        best = None
        for b in allowed:
            if b == 'gam' and (gam_n >= f.p.get('max_gam', 2) or f.trust < 30): continue
            cost, t, staff, inc = BIZ[b][:4]
            need = max(0, staff - max(0, f.free() - f.p['reserve']))
            total = LAND['LOT'] + cost + need * RECRUIT
            if f.cash - total >= reserve_cash + need * UPKEEP * 2:
                val = inc - staff * UPKEEP
                if best is None or val > best[0]: best = (val, b, total, need)
        if best:
            _, b, total, need = best
            hire(f, need); f.cash -= LAND['LOT'] + BIZ[b][0]
            f.lots.append(dict(biz=b, built=m, closed_until=0, extra=0))
            f.land_val += LAND['LOT']; f.biz_val += BIZ[b][0] * BIZ_VAL
            f.trust = min(100, max(0, f.trust + BIZ[b][5]))
    # 3) residential / shop
    for kind in ('R', 'SHO'):
        avail = (FREE_R - (f.R - 2)) if kind == 'R' else (1 if f.SHO == 0 and shared['SHO'] > 0 else 0)
        g = 1 if kind == 'R' else 2
        if avail > 0:
            need = max(0, g - max(0, f.free() - f.p['reserve']))
            total = LAND[kind] + need * RECRUIT
            if f.cash - total >= reserve_cash + 3000:
                hire(f, need); f.cash -= LAND[kind]; f.land_val += LAND[kind]
                if kind == 'R': f.R += 1
                else: f.SHO += 1; shared['SHO'] -= 1
    # 4) top up reserve squad
    short = f.p['reserve'] - f.free()
    while short > 0 and f.cash - RECRUIT >= reserve_cash + 1500:
        hire(f, 1); short -= 1
    # 5) defensive families post their spare members as extra guards on top businesses
    if f.p.get('post_guards'):
        for l in f.lots: l['extra'] = 0
        spare = f.free()
        tops = sorted([l for l in f.lots if l['biz']], key=lambda l: -BIZ[l['biz']][3])
        i = 0
        while spare > 0 and tops:
            tops[i % len(tops)]['extra'] += 1; spare -= 1; i += 1
            if i >= 2 * len(tops[:2]): break

def defenders(target, rival):
    return BIZ[target['biz']][2] + target['extra'] + FR['response'] * max(0, rival.free())

def injure(f, n, m, lots_first=None):
    n = min(n, f.active)
    if n <= 0: return
    f.active -= n; f.inj.append((n, m + FR['injury_months']))

def fight(att, dfn, m, mode):
    angry = att.p.get('retaliate') and getattr(att, 'hit_month', -9) >= m - 1
    if not (att.p.get('attack') or angry) or m < FR['min_month']: return
    squad = att.free()
    if squad < att.p.get('min_squad', 2): return
    best = None
    for l in dfn.lots:
        if not l['biz'] or l['closed_until'] > m or m < l['built'] + BIZ[l['biz']][1]: continue
        d = defenders(l, dfn); p = win_chance(squad, d)
        val = BIZ[l['biz']][3]
        thr = att.p['threshold'] if att.p.get('attack') else att.p.get('ret_threshold', .5)
        if p >= thr and (best is None or p * val > best[0]): best = (p * val, l, p, d)
    if not best: return
    _, tgt, p, d = best
    att.fights += 1; att.cash -= FR['prep'] * squad; dfn.hit_month = m
    att.heat = min(100, att.heat + FR['heat_att']); dfn.heat = min(100, dfn.heat + FR['heat_def'])
    att.trust = max(0, att.trust - FR['trust_att'])
    if random.random() < p:
        att.wins += 1
        injure(att, round(squad * FR['win_loss_att']), m)
        injure(dfn, round(d * FR['win_loss_def']), m)
        if mode == 'raid':
            tgt['closed_until'] = m + FR['close_months']
            steal = min(max(0, dfn.cash), BIZ[tgt['biz']][3] * FR['steal_months'])
            dfn.cash -= steal; att.cash += steal; att.stolen += steal
            dfn.lost_income += BIZ[tgt['biz']][3] * FR['close_months']
        else:  # takeover: block changes hands, business shut 1 month
            dfn.lots.remove(tgt); dfn.land_val -= LAND['LOT']; dfn.biz_val -= BIZ[tgt['biz']][0] * BIZ_VAL
            tgt['closed_until'] = m + 1; tgt['extra'] = 0
            if not FR['takeover_keeps_biz']: tgt['biz'] = None
            att.lots.append(tgt); att.land_val += LAND['LOT']
            if tgt['biz']: att.biz_val += BIZ[tgt['biz']][0] * BIZ_VAL
    else:
        injure(att, round(squad * FR['lose_loss_att']), m)
        injure(dfn, round(d * FR['lose_loss_def']), m)

def month_end(f, m):
    f.active += sum(n for n, r in f.inj if r <= m); f.inj = [(n, r) for n, r in f.inj if r > m]
    lvl = f.fee(m); fe, ft, fg = FEE[lvl]
    f.hh = getattr(f, 'hh', 1.0) * (1 + fg)
    tm = 1 + (f.trust - 50) / 50 * TRUST_EFF
    inc = f.R * fe * f.hh + f.SHO * RENT * (0.5 if f.heat > 70 else 1)
    heat_add, trust_add = 0, f.R * ft
    for l in f.lots:
        if not l['biz']: continue
        if m < l['built'] + BIZ[l['biz']][1] or l['closed_until'] > m: continue
        cost, t, staff, base, h, tb, tmo, slow, busy = BIZ[l['biz']]
        r = random.random(); dm = slow if r < .25 else (busy if r > .75 else 1)
        inc += base * dm; heat_add += h; trust_add += tmo
    req = f.required()
    if f.active < req: inc *= f.active / req           # unguarded blocks earn nothing
    f.cash += inc * tm - f.upkeep()
    f.heat = min(100, max(0, f.heat + heat_add - COOL)); f.trust = min(100, max(0, f.trust + trust_add))
    f.land_val *= (1 + LAND_G)
    if f.heat >= 100:  # police raid: lose highest-heat business
        bl = [l for l in f.lots if l['biz']]
        if bl:
            worst = max(bl, key=lambda l: BIZ[l['biz']][4]); f.biz_val -= BIZ[worst['biz']][0] * BIZ_VAL; worst['biz'] = None
        f.heat = 50; f.raided = getattr(f, 'raided', 0) + 1

def play(pa, pb, mode='raid'):
    a, b = Fam('A', pa), Fam('B', pb); shared = {'SHO': SHO_TOTAL}
    for m in range(1, 13):
        order = [a, b] if random.random() < .5 else [b, a]
        for f in order: economy(f, m, shared)
        for f in order: fight(f, b if f is a else a, m, mode)
        for f in (a, b): month_end(f, m)
        for f in (a, b):
            if f.cash < 0 or f.trust <= 0: f.dead = True
    def score(f): return -1e9 if getattr(f, 'dead', False) else f.nw()
    return a, b, score(a), score(b)

BASE_BIZ = ['stall', 'rest', 'bar', 'ent', 'gam']
def pol(name, reserve=0, attack=False, threshold=.6, post=False, fee='M', biz=BASE_BIZ, max_gam=1, min_squad=2, retaliate=False, ret_threshold=.5):
    return dict(name=name, reserve=reserve, attack=attack, threshold=threshold, post_guards=post, fee=fee,
                biz=biz, max_gam=max_gam, min_squad=min_squad, retaliate=retaliate, ret_threshold=ret_threshold)

def tournament(pols, mode='raid', n=1500, seed=1, show=True):
    random.seed(seed)
    names = [p['name'] for p in pols]
    W = {x: {} for x in names}; stats = {x: dict(nw=[], fights=[], wins=[], stolen=[], dead=0, raided=0) for x in names}
    for pa in pols:
        for pb in pols:
            w = 0
            for _ in range(n):
                a, b, sa, sb = play(pa, pb, mode)
                w += (sa > sb) + 0.5 * (sa == sb)
                s = stats[pa['name']]
                s['nw'].append(a.nw()); s['fights'].append(a.fights); s['wins'].append(a.wins); s['stolen'].append(a.stolen)
                s['dead'] += getattr(a, 'dead', False); s['raided'] += getattr(a, 'raided', 0)
            W[pa['name']][pb['name']] = w / n
    if show:
        print(f"\n=== mode: {mode} ===   win rate of ROW vs COLUMN")
        print(" " * 12 + "".join(f"{x:>11}" for x in names) + "   avg")
        for x in names:
            row = [W[x][y] for y in names]
            print(f"{x:12}" + "".join(f"{v:11.0%}" for v in row) + f"{st.mean(row):7.0%}")
        print(f"\n{'policy':12}{'avg NW':>9}{'fights':>8}{'won':>6}{'stolen':>9}{'bust%':>7}{'raids':>7}")
        for x in names:
            s = stats[x]; g = len(s['nw'])
            print(f"{x:12}{st.mean(s['nw']):9.0f}{st.mean(s['fights']):8.1f}{st.mean(s['wins']):6.1f}"
                  f"{st.mean(s['stolen']):9.0f}{s['dead']/g:7.1%}{s['raided']/g:7.2f}")
    return W

if __name__ == '__main__':
    P = [pol('Peaceful'),
         pol('Guarded', reserve=3, post=True),
         pol('Raider', reserve=4, attack=True, threshold=.6),
         pol('Warlord', reserve=7, attack=True, threshold=.55)]
    tournament(P, 'raid')
    tournament(P, 'takeover')
