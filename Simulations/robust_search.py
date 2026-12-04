import random, statistics as st, time
exec(open('demand_sim.py').read().split('random.seed(42)')[0])
def rand_plan(style):
    plan = {}
    for m in range(1, 13):
        a = {'fee': 'L' if style == 'honest' else random.choice(['H', 'H', 'M'])}
        r = random.random()
        if r < .15: a['R'] = 1
        elif r < .22: a['SHO'] = 1
        if random.random() < .6 and m <= 11:
            a['LOT'] = 1
            a[random.choice(['stall', 'rest', 'bar', 'ent'] if style == 'honest' else ['bar', 'ent', 'gam', 'gam', 'rest'])] = 1
        if style == 'greedy' and random.random() < .3: a['bribe'] = 1
        plan[m] = a
    return plan
def ok(plan, style):
    if sum(p.get('R', 0) for p in plan.values()) > 2 or sum(p.get('SHO', 0) for p in plan.values()) > 1 or sum(p.get('LOT', 0) for p in plan.values()) > 10: return False
    if style == 'greedy' and (sum(p.get('gam', 0) for p in plan.values()) < 2 or sum(1 for p in plan.values() if p['fee'] == 'H') < 4): return False
    return True
random.seed(5); SAMPLES = [make_rolls() for _ in range(120)]
MODEL = "town · separate swings"
def score(plan):
    vals = []; bust = 0
    for rl in SAMPLES:
        nw, mc = run(plan, rl, MODEL)
        if mc < 0: bust += 1; vals.append(0)
        else: vals.append(nw)
    return st.mean(vals), bust / len(SAMPLES)
best = {}
t = time.time()
for style, n in (('honest', 4000), ('greedy', 12000)):
    b = None; tried = 0
    while tried < n:
        p = rand_plan(style)
        if not ok(p, style): continue
        tried += 1
        # quick filter on expected model first
        nw, mc = run(p, None, "expected") if False else (None, None)
        s, bust = score(p)
        if b is None or s > b[0]: b = (s, bust, p)
    best[style] = b
    print(style, "score", round(b[0]), "bust", f"{b[1]:.0%}", round(time.time() - t), "s")
    for m in range(1, 13): print("  ", m, b[2][m])
# head-to-head with fresh shared rolls
random.seed(99); hw = hb = gb = 0; N = 5000; hn = []; gn = []
for _ in range(N):
    rl = make_rolls()
    h, hm = run(best['honest'][2], rl, MODEL); g, gm = run(best['greedy'][2], rl, MODEL)
    hl, gl = hm < 0, gm < 0
    hb += hl; gb += gl
    if hl and not gl: res = 0
    elif gl and not hl: res = 1
    elif hl and gl: res = .5
    else: res = 1 if h > g else 0
    hw += res; hn.append(h); gn.append(g)
print(f"Head-to-head (town roll, separate swings): Honest wins {hw/N:.0%} · Honest bankrupt {hb/N:.0%} · Greedy bankrupt {gb/N:.0%} · mean NW H {st.mean(hn):.0f} G {st.mean(gn):.0f}")
