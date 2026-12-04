"""Numbers sheet v16 = v15 + Step 4 (Exploration Checkpoint 8): grey-block bonus (Port bar x1.2, Offices restaurant x1.2, Factory stall x1.5; Settings V16) and every rival tier chooses business + space by real income (eco.placeAware). Was: v15 = v14 + Step 3 rival fixes (Nov 28, 2026, Exploration Checkpoint 7):
- Rival tiers 4-6: Shops blocks first from month 8 (eco.shopsFrom = 8), attacks whenever its usual test passes (fight.weakAt = 99),
  late push from month 13 (fight.late: 60% win chance, gain >= 0.7 x cost, Suspicion cap 75, up to 30 fighters).
- Tiers 1-3 and every other number unchanged. Loads v14 (formulas kept) and rebuilds only the tab "Rival v2".
Recalculate with LibreOffice before exporting. Usage:
    python3 build_numbers_sheet_v15.py [v14.xlsx] [v15.xlsx] [tiers.json]
"""
import sys, json
from copy import copy
from openpyxl import load_workbook
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v15_2026-11-28.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v16_2026-11-28.xlsx"
TIERS = sys.argv[3] if len(sys.argv) > 3 else "v14_sim/results/rival_tiers_v16.json"
wb = load_workbook(SRC)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


# ---------------------------------------------------------------- Rival v2 tab
tiers = json.load(open(TIERS))["tiers"]
del wb["Rival v2"]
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
    "eco.placeAware": "Chooses business and space together by the block's real income (v16)",
    "eco.shopsFrom": "Shops blocks first in its buying order from month (v15)",
    "fight.late.from": "Late push (v15): from month", "fight.late.minChance": "Late push: attacks at win chance ≥", "fight.late.minEdge": "Late push: expected gain at least × cost",
    "fight.late.maxSuspicion": "Late push: never attacks above Suspicion", "fight.late.maxFighters": "Late push: most fighters sent",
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
rv2["B2"] = "Rival v2 — six skill tiers (v16)"; style_like(wb["Rival"], "B2", "B2") if False else None
rv2["B3"] = ("One difficulty for the player. The game keeps a rival rank between games: a win moves the rival one tier up, a loss one tier down; the first game is tier 1. "
             "A blank cell = the habit of the Rival tab (today's rival). Tiers 1-2 fight by the Rival tab's Stage 2 fight rules. Source: Exploration Checkpoint 5 / Sim Report v12; v15 changes for tiers 4-6: Exploration Checkpoint 7 (Shops from month 8, attacks whenever worth it, late push from month 13).")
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
    ("Simulation results (Nov 28, 2026 · v14_sim · 300 unseen games per cell · static values, not formulas)", None, None, None, None),
    ("Player win % against each tier, v14 -> v15 (tiers 1-3 unchanged)", None, None, None, None),
    ("Tier", "Designer style (Tata v2 + Shops m8)", "Strong styles", "First-timer models", "Note"),
    (4, "75% -> 70%", "45-74% -> 44-74%", "2-17% -> 1-14%", "Shops from m8, attacks whenever worth it, late push"),
    (5, "57% -> 49%", "37-52% -> 33-51%", "1-12% -> 1-9%", "Same + bigger reserve"),
    (6, "54% -> 41%", "32-49% -> 27-47%", "1-10% -> 0-7%", "Top tier. Rival gets 1.5 of 2 Shops vs the designer style; 0.6 attacks a game (0.4 in months 13-18)"),
    ("v16", "grey-block bonus + placeAware: within ±5 points of v15 (Checkpoint 8)", "first mover 50.7% at -¥2,200 (pool of 6)", None, None),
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

# ---------------------------------------------------------------- V16 Settings: grey-block bonus
from openpyxl.workbook.defined_name import DefinedName
st = wb["Settings"]
def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)
rows16 = [
    ("V16 (decided Nov 28: Exploration Checkpoint 8)", None, None, None, None),
    ("Next to the Port: bar income", 1.2, "×", "Sailors drink: a bar sharing a side with the Port earns this × (on top of the station/shrine bonus and Shops).", "GreyPortBar"),
    ("Next to the Offices: restaurant income", 1.2, "×", "Salarymen eat lunch: a restaurant sharing a side with the Offices earns this ×.", "GreyOfficesRest"),
    ("Next to the Factory: street stall income", 1.5, "×", "Workers buy street food: a stall sharing a side with the Factory earns this ×.", "GreyFactoryStall"),
]
for i, (label, value, unit, note, nm) in enumerate(rows16):
    r = 106 + i
    st.cell(r, 2, label); style_like(st, "B98" if value is None else "B99", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C99", f"C{r}"); st[f"C{r}"].number_format = "0.00"
        st.cell(r, 4, unit); style_like(st, "D99", f"D{r}")
        st.cell(r, 5, note); style_like(st, "E99", f"E{r}")
        name(nm, f"Settings!$C${r}")

wb["Rival"]["B57"] = "v14/v15: this tab is rival tier 1 (and the base of tier 2). Tiers 3-6 and the rank rule are on the tab 'Rival v2'."
wb["Fights"]["B64"] = ("v15 (Nov 28): fight numbers unchanged. Rival tiers 4-6 attack whenever it is worth it (not only when you hold few free men) "
                       "and push harder from month 13. A big war chest still deters them: 1.4-2.2 fights a game against strong play (Checkpoint 7).")
rd = wb["README"]
rd["B2"] = "NINKYŌ 任俠 — Numbers Sheet v16"
rd["B3"] = ("Game data + balance model · Nov 28, 2026 · matches GDD v3.3 (v16 = v15 + grey-block bonus: Port bar ×1.2, Offices restaurant ×1.2, "
            "Factory stall ×1.5; every rival tier picks business + space by real income). v15 = rival tiers 4-6 Shops from month 8, attacks whenever worth it, late push.")
rd["C33"] = "v16: the six rival tiers (habits per tier), first mover's cash per tier, rank rule, simulation results."
wb.save(OUT)
print("saved", OUT)
