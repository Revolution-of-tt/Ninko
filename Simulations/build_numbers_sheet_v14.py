"""Numbers sheet v14 = v13 + the Stage 2 playtest-review decisions (Nov 11–14, Exploration Checkpoints 1–5, Sim Report v12):
- Entertainment venue can't be started before month 4, gambling den not before month 6 (bars stay free).
- Converting: demolition time 1 month -> 0 (the 25% fee stays).
- Rival v2: six skill tiers (tab "Rival v2"), rank between games (win = one tier up, loss = one tier down, first game tier 1).
- First mover's start cash per tier: tiers 1-3 ¥10,600 · tier 4 ¥10,200 · tiers 5-6 ¥9,800 (was ¥11,150 for everyone).
- Honest plan re-scripted: a bar in month 1, the first venue in month 4, later moves shifted so cash never goes below 0 (the Greedy plan already respects the lock).
Every other number is unchanged. Loads v13 (formulas kept). Recalculate with LibreOffice before exporting. Usage:
    python3 build_numbers_sheet_v14.py [v13.xlsx] [v14.xlsx] [tiers.json]
"""
import sys, json
from copy import copy
from openpyxl import load_workbook
from openpyxl.workbook.defined_name import DefinedName
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v13_2026-11-10.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v14_2026-11-14.xlsx"
TIERS = sys.argv[3] if len(sys.argv) > 3 else "v13_sim/results/rival_tiers_v14.json"
wb = load_workbook(SRC)


def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


# ---------------------------------------------------------------- Settings
st = wb["Settings"]
st["C40"] = 10600
st["E40"] = ("v14 (was ¥11,150): the first mover's start cash against rival tiers 1-3. Tier 4: ¥10,200, tiers 5-6: ¥9,800 (tab Rival v2). "
             "With venues and dens locked early, picking land first is worth more, and more against a stronger rival.")
st["C78"] = 0
st["E78"] = "v14 (was 1): no demolition month. The new business starts building at once; the 25% demolition fee stays."
rows = [
    ("V14 (decided Nov 14: Exploration Checkpoints 1-5 · Sim Report v12)", None, None, None, None),
    ("Entertainment venue: can be started from month", 4, "month", "Early lock: no venue in months 1-3 (started in month 4, it opens in month 6). Removes the month-1 venue opener.", "VenueFromMonth"),
    ("Gambling den: can be started from month", 6, "month", "No den in months 1-5 (started in month 6, it opens in month 8). Applies to building and converting, for both families.", "DenFromMonth"),
    ("Rival tiers", 6, "tiers", "Rival v2: six skill tiers (tab Rival v2). One difficulty for the player, no menu.", "RivalTiers"),
    ("Rival rank: first game at tier", 1, "tier", "The game remembers the rank between games.", "RivalStartTier"),
    ("Rival rank: after a win", 1, "tier up", "Up to the top tier.", "RivalRankUp"),
    ("Rival rank: after a loss", 1, "tier down", "Down to tier 1.", "RivalRankDown"),
]
for i, (label, value, unit, note, nm) in enumerate(rows):
    r = 98 + i
    st.cell(r, 2, label); style_like(st, "B90" if value is None else "B92", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C92", f"C{r}"); st[f"C{r}"].number_format = "0"
        st.cell(r, 4, unit); style_like(st, "D92", f"D{r}")
        st.cell(r, 5, note); style_like(st, "E92", f"E{r}")
        name(nm, f"Settings!$C${r}")

# ---------------------------------------------------------------- Businesses: available from month
bz = wb["Businesses"]
COL = 24  # X
bz.cell(5, COL, "Available from month"); style_like(bz, "B5", "X5")
for r, v in zip(range(6, 11), (1, 1, 1, "=VenueFromMonth", "=DenFromMonth")):
    bz.cell(r, COL, v); style_like(bz, f"G{r}", f"X{r}")

# ---------------------------------------------------------------- Honest plan respects the lock
hs = wb["Sim - Honest"]
# Same businesses as the v13 plan, but a bar opens the game and the first venue waits for month 4 (later moves shift so cash never goes below 0).
HONEST = {1: {"D": 1, "G": 1}, 4: {"D": 1, "H": 1}, 5: {"D": 1, "E": 1}, 6: {"D": 1, "F": 1}, 7: {"B": 1, "D": 1, "E": 1},
          8: {"D": 1, "H": 1}, 9: {"D": 1, "F": 1}, 10: {"D": 1, "G": 1}, 11: {"B": 1, "D": 1, "G": 1}}
for m in range(1, 13):
    for c in "BCDEFGHI":
        hs[f"{c}{6 + m}"] = HONEST.get(m, {}).get(c, 0)

# ---------------------------------------------------------------- Rival v2 tab
tiers = json.load(open(TIERS))["tiers"]
LABEL = {
    "eco.reserveMode": "Cash reserve: 'months' of salaries, or 'safe' (what a Slow payday can't cover + the months below)",
    "eco.reserveMonths": "Cash reserve (months of salaries)", "eco.bribeAt": "Bribes at Suspicion", "eco.fees": "Fees: 'rival' (rule by Trust), L, M or H",
    "eco.feeHighAt": "Fee rule: High at Trust", "eco.feeLowAt": "Fee rule: Low at Trust", "eco.minBuildIncome": "Early: builds nothing earning less than ¥/month",
    "eco.minBuildIncomeUntil": "…until month", "eco.buildPick": "Business choice ('income' = best it can afford)", "eco.maxDens": "Most gambling dens",
    "eco.maxVenues": "Most entertainment venues", "eco.densFrom": "Dens only from month", "eco.patience": "Months it waits for a bigger business",
    "eco.saveBlocksBuy": "While waiting, buys no land", "eco.buyZones": "Land it buys ('emptyThenShops' = never Villages)", "eco.buyPerMonth": "Most blocks bought per month",
    "eco.buyFirst": "Buys land before building", "eco.convert": "Converts businesses", "eco.convertMinGain": "Converts when the new business earns at least ×",
    "eco.convertMinMonths": "Converts only with this many earning months left", "eco.convertWhen": "Converts before or after buying land",
    "eco.skipGamblingBelowTrust": "No dens below Trust", "eco.buildMinMonths": "Builds only with this many earning months left", "eco.endgameFees": "High fees in the last month",
    "eco.posture.behindAt": "BEHIND when its Net Worth is lower by", "eco.posture.aheadAt": "AHEAD when its Net Worth is higher by",
    "eco.posture.behind.reserveMonths": "Behind: cash reserve (months)", "eco.posture.behind.maxDens": "Behind: most dens",
    "eco.posture.behind.fight.weakAt": "Behind: attacks when you have ≤ free men", "eco.posture.behind.fight.minChance": "Behind: attacks at win chance ≥",
    "eco.posture.ahead.reserveMonths": "Ahead: cash reserve (months)", "eco.posture.ahead.fight.weakAt": "Ahead: attacks when you have ≤ free men (−1 = only strikes back)",
    "eco.posture.ahead.fight.chestRatio": "Ahead: free men = this × yours",
    "fight.style": "Fight style", "fight.weakAt": "Attacks when you have ≤ free men", "fight.minChance": "Attacks at win chance ≥", "fight.strikeBackChance": "Strikes back at win chance ≥",
    "fight.minSwing": "Target worth at least ¥ (gap swing)", "fight.minEdge": "Expected gain at least × cost", "fight.maxFighters": "Most fighters sent",
    "fight.maxSuspicion": "Never attacks above Suspicion", "fight.trustFloor": "Never attacks below Trust", "fight.reserveMonths": "Fight spending keeps this reserve (months)",
    "fight.attackFrom": "No attacks before month", "fight.noSlow": "Never attacks in a Slow month", "fight.townTargets": "Attacks Villages or Shops",
    "fight.matchMax": "Free men: at most", "fight.chestRatio": "Free men = this × your free men", "fight.chestAfterHit": "Free men for 3 months after being attacked: at least",
    "fight.baseChest": "Free men: at least (from month 3)", "fight.matchLowest2": "Counts your lowest free men over 2 months", "fight.dismissAbove": "Dismisses free men above that",
}


def flat(d, pre):
    out = {}
    for k, v in (d or {}).items():
        if isinstance(v, dict):
            out.update(flat(v, f"{pre}{k}."))
        else:
            out[f"{pre}{k}"] = v
    return out


flats = [{**flat(t.get("eco"), "eco."), **flat(t.get("fight"), "fight.")} for t in tiers]
keys = [k for k in LABEL if any(k in f for f in flats)] + sorted({k for f in flats for k in f} - set(LABEL))
rv2 = wb.create_sheet("Rival v2", wb.sheetnames.index("Rival") + 1)
rv2["B2"] = "Rival v2 — six skill tiers (v14)"; style_like(wb["Rival"], "B2", "B2") if False else None
rv2["B3"] = ("One difficulty for the player. The game keeps a rival rank between games: a win moves the rival one tier up, a loss one tier down; the first game is tier 1. "
             "A blank cell = the habit of the Rival tab (today's rival). Tiers 1-2 fight by the Rival tab's Stage 2 fight rules. Source: Exploration Checkpoint 5 / Sim Report v12.")
hdr = ["Habit", "Key (exported)"] + [f"Tier {i + 1}" for i in range(len(tiers))]
for c, v in enumerate(hdr, start=2):
    rv2.cell(5, c, v)
meta = [("Name", "name", [t["name"] for t in tiers]), ("First mover's start cash ¥", "firstMoverStartCash", [t["firstMoverStartCash"] for t in tiers])]
r = 6
for label, key, vals in meta:
    rv2.cell(r, 2, label); rv2.cell(r, 3, key)
    for c, v in enumerate(vals, start=4):
        rv2.cell(r, c, v)
    r += 1
for k in keys:
    rv2.cell(r, 2, LABEL.get(k, k)); rv2.cell(r, 3, k)
    for c, f in enumerate(flats, start=4):
        if k in f:
            v = f[k]
            rv2.cell(r, c, ("Yes" if v else "No") if isinstance(v, bool) else v)
    r += 1
rv2.cell(r, 3, "END")
res = [
    ("Simulation results (Nov 14, 2026 · v13_sim · static values, not formulas)", None, None, None, None),
    ("Player win % against each tier (200 games per cell, small habit noise)", None, None, None, None),
    ("Tier", "First-timer models", "Careful player (keeps 3 free)", "Strong styles", "Note"),
    (1, "38-79%", "74%", "88-100%", "Today's rival habits"),
    (2, "20-49%", "57%", "89-96%", "Smaller reserve, upgrades sooner"),
    (3, "14-54%", "33%", "77-95%", "New economy, attacks only weak players"),
    (4, "5-25%", "12%", "60-78%", "New economy, 1-month reserve"),
    (5, "1-17%", "5%", "44-61%", "Top tier with a bigger reserve"),
    (6, "0-12%", "4%", "38-53%", "Top tier. Best counter-style found: 53%"),
]
r += 2
for row in res:
    for c, v in enumerate(row, start=2):
        if v is not None:
            rv2.cell(r, c, v)
    r += 1
rv2.column_dimensions["B"].width = 62; rv2.column_dimensions["C"].width = 34
for col in "DEFGHI":
    rv2.column_dimensions[col].width = 16
wb["Rival"]["B57"] = "v14: this tab is rival tier 1 (and the base of tier 2). Tiers 3-6 and the rank rule are on the tab 'Rival v2'."
wb["Fights"]["B64"] = ("v14 (Nov 14): fight numbers unchanged. The results above are from v13 (Sim Report v11). With the v14 lock and rival v2: "
                       "1-3 fights a game against strong play; the top-tier rival attacks when you hold ≤ 4 free men and it can reach 65% (Sim Report v12).")

# ---------------------------------------------------------------- README
rd = wb["README"]
rd["B2"] = "NINKYŌ 任俠 — Numbers Sheet v14"
rd["B3"] = ("Game data + balance model · Nov 14, 2026 · matches GDD v3.1 (v14 = v13 + early lock for venues and dens, demolition month 0, "
            "rival v2 with six tiers and a rank between games, first mover's cash per tier).")
rd["B33"] = "Rival v2"; rd["C33"] = "v14: the six rival tiers (habits per tier), first mover's cash per tier, rank rule, simulation results."
style_like(rd, "B32", "B33"); style_like(rd, "C32", "C33")
wb.save(OUT)
print("saved", OUT)
