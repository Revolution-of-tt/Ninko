"""Numbers sheet v10 = v9 + the Nov 9 playtest changes (Set 1 from the v10 simulation report).
- 18 months; start cash 12,000; first mover 11,150; empty space 1,500 and no guard while empty;
  land boom 9%; gambling den 10,000 and +12 Suspicion/month.
- New rules: sell empty spaces (3% agent fee, a sale undoes one purchase's boom), convert a
  business (demolition 25% of the old build cost + 1 month), staff on opening, empty spaces
  counted at sale value in Net Worth.
- Rival: fees High at Trust 95 / Low at 80; no business that can't earn 4 months (convert: 3);
  converts when the new business earns at least 2x; staffs when a business opens; never sells.
- Sim - Honest / Sim - Greedy run 18 months (same moves as v9, nothing new in months 13-18).
Loads v9 (formulas kept) and edits it. Usage:
    python3 build_numbers_sheet_v10.py [v9.xlsx] [v10.xlsx]
"""
import sys
from copy import copy
from openpyxl import load_workbook
from openpyxl.workbook.defined_name import DefinedName

SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v9_2026-11-08.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v10_2026-11-09.xlsx"
wb = load_workbook(SRC)
MONTHS = 18
FIRST, LAST = 7, 6 + MONTHS          # plan rows (month 1 = row 7, month 18 = row 24)
P0 = LAST + 3                        # business parameter block starts here (row 27)


def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


# ---------------------------------------------------------------- Settings
st = wb["Settings"]
st["C7"] = 12000
st["E7"] = "v10: more room to start, since an empty space now costs ¥1,500. A gambling den all-in is ¥11,500 (land + build; staff are hired when it opens)."
st["C15"] = MONTHS
st["E15"] = "v10 (Nov 9): 18 months so long investments (venues, gambling dens, converting) can pay back. First game ~35–40 min."
st["C40"] = 11150
st["E40"] = ("v10: tuned with 'varied habits' mirror matches (2,000 games): first mover wins 50.0%. "
             "Identical bots have a cliff here (¥11,200 → 31%, ¥11,250 → 71%), so only the varied-habits number is the pass/fail check. "
             "Re-check after any number change.")
st["C41"] = 0.09
st["E41"] = "v10: the main pacing knob (correlation +0.83 with the fill month). 9% → town 90% owned by ~month 14, full ~month 16."
st["E46"] = "All owned land (incl. HQ) grows in value each month. v10: in Net Worth, Empty spaces count at sale value instead (see V10 RULES)."

rows = [
    ("V10 RULES (chosen Nov 9 from the v10 simulation report)", None, None, None, None),
    ("Selling allowed", "Yes", "", "Only Empty spaces, with or without a business. You get the land price only; a business on it is lost. Guards and staff become free. The rival never sells.", "SellAllowed"),
    ("Agent fee on a sale", 0.03, "% of price", "Taken from the sale price.", "SellAgentFee"),
    ("Market drop on a sale", "Undo one boom", "", "A sale divides every free block's price by (1 + land boom). Fix for an exploit: buying and selling back always costs exactly the agent fee.", "SellDropRule"),
    ("Converting allowed", "Yes", "", "Change a business into another (up or down). Pay the new build cost + demolition fee. The old business is lost (its value leaves Net Worth). This month's income from it is kept.", "ConvertAllowed"),
    ("Demolition fee", 0.25, "% of OLD build cost", "Hardly matters for cheap businesses (stall: ¥125).", "DemolishFeeShare"),
    ("Demolition time", 1, "months", "The new business starts building after this, then its normal build time.", "DemolishMonths"),
    ("Staff on opening", "Yes", "", "Building hires nobody. A business only opens (earns, makes Suspicion, Trust per month) once its staff are assigned; hiring then costs ¥300 + first salary. Under construction = treated as an empty space (no guard).", "StaffOnOpen"),
    ("Empty spaces in Net Worth", "Sale value", "", "Fix for an exploit: Net Worth counts each Empty space at what it would sell for now (current price − agent fee). Village, Shops and HQ stay at book value (+2%/month).", "EmptyLandNetWorth"),
    ("Balance test: varied habits", "Yes", "", "npm run balance gives each family slightly different habits per game (cash reserve ±0.5 months, bribe at Suspicion ±5). Identical bots make the head start a knife-edge.", "BalanceVariedHabits"),
    ("Varied habits: reserve spread", 0.5, "± months", "", "BalanceReserveSpread"),
    ("Varied habits: bribe spread", 5, "± Suspicion", "", "BalanceBribeSpread"),
]
r0 = 72
for i, (label, value, unit, note, nm) in enumerate(rows):
    r = r0 + i
    st.cell(r, 2, label)
    style_like(st, "B54" if value is None else "B55", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C55", f"C{r}")
        if isinstance(value, float) and value < 1 and unit.startswith("%"):
            st[f"C{r}"].number_format = "0%"
        st.cell(r, 4, unit); style_like(st, "D55", f"D{r}")
        st.cell(r, 5, note); style_like(st, "E55", f"E{r}")
        name(nm, f"Settings!$C${r}")

# ---------------------------------------------------------------- Map
mp = wb["Map"]
mp["S8"] = 1500
mp["T8"] = 0
mp["V8"] = "Build a business · bonus (×1.3) / watched by position · v10: no guard while empty or under construction"

# ---------------------------------------------------------------- Businesses
bz = wb["Businesses"]
bz["E10"] = 10000
bz["I10"] = 12
bz["T10"] = "Bakuto roots. Best income, wild swings, heavy Suspicion, hurts Trust. v10: ¥10,000 and +12/mo (was ¥12,000 / +15) so a den can pay back over 18 months."
bz["B3"] = ("Higher income demands more of everything: money, gang members, build time, Suspicion, Trust, and a bigger demand swing. "
            "Gang members listed here run the business and guard its block (v10: hired when it opens).")

# ---------------------------------------------------------------- Rival
rv = wb["Rival"]
rv["E21"] = 95
rv["G21"] = "v10: was 70. Builds Trust first, then cashes in."
rv["E22"] = 80
rv["G22"] = "v10: was 30. Low fees while Trust ≤ 80 (from the start), otherwise unchanged."
rv["D18"] = "Build the best business it can afford that can still earn for the minimum months below"
rv["G20"] = ("Order: empty spaces (bonus, then normal, then watched), then Shops, then Village. Anywhere on the map. "
             "Empty spaces need no guard (v10).")
extra = [
    ("v10 rules (Nov 9)", None, None, None, None),
    ("Minimum months a new business must earn", 4, "months", "Rule 3 skips a business that would open too late to earn this long (no wasted builds in the last months).", "RivalMinEarnMonths"),
    ("Convert: new business earns at least", 2, "× the old one", "Checked after buying: if no free block is affordable, it converts its lowest-earning business into the best affordable one.", "RivalConvertMinGain"),
    ("Convert: minimum months it must earn", 3, "months", "Counts demolition time + build time.", "RivalConvertMinMonths"),
    ("Staffing", "Always first", "", "Free action at the start of its turn: staff every business that is ready (hiring as needed), before any rule.", "RivalStaffing"),
    ("Selling land", "Never", "", "The rival never sells land (same choice as never dismissing).", "RivalSells"),
]
for i, (label, value, unit, note, nm) in enumerate(extra):
    r = 40 + i
    rv.cell(r, 3, label)
    style_like(rv, "B27" if value is None else "C24", f"C{r}")
    if value is not None:
        rv.cell(r, 5, value); style_like(rv, "E24", f"E{r}")
        rv.cell(r, 6, unit); rv.cell(r, 7, note)
        name(nm, f"Rival!$E${r}")
rv["C37"] = ("Can afford a block or building = cash in hand still ≥ the reserve (2 months of salaries) after the move and any hiring. "
             "With payday at the start of the month, cash in hand is the month-end cash.")

# ---------------------------------------------------------------- Balance Check / Income: '12' → Months
bc = wb["Balance Check"]
bc["K11"] = "Trust over the game"
for r in range(12, 17):
    bc[f"K{r}"] = f"=Businesses!$J${r-6}+Businesses!$K${r-6}*(Months-Businesses!$F${r-6})"
inc = wb["Income"]
inc["G12"] = "Trust over the game (per block)"
for r, src in ((13, 6), (14, 7), (15, 8)):
    inc[f"F{r}"] = f"=D{src}*(1+F{src})^Months"
    inc[f"G{r}"] = f"=E{src}*Months"
inc["B26"] = "Land value after the game"
inc["C26"] = "=(1+LandGrowth)^Months-1"
inc["G26"] = "A plain book-value block is worth this much more at the end (Empty spaces count at sale value instead)."

# ---------------------------------------------------------------- Sims: 18 months
PCOLS = "EFGHI"
def sim_sheet(ws, title, subtitle):
    ws["A1"] = title
    ws["A2"] = subtitle
    # read the 12 plan months, then clear rows 7..40
    plan = []
    for r in range(7, 19):
        plan.append([ws.cell(r, c).value for c in range(1, 12)])   # A..K
    tmpl_input = [copy(ws.cell(7, c)._style) for c in range(1, 48)]
    for r in range(7, 41):
        for c in range(1, 48):
            ws.cell(r, c).value = None
    fee_last = plan[-1][9]
    for m in range(1, MONTHS + 1):
        r = 6 + m
        p = r - 1
        vals = plan[m - 1] if m <= 12 else [m, 0, 0, 0, 0, 0, 0, 0, 0, fee_last, 0]
        for c in range(1, 12):
            ws.cell(r, c).value = vals[c - 1]
        f = {}
        f["L"] = f"=L{p}+B{r}"; f["M"] = f"=M{p}+C{r}"; f["N"] = f"=N{p}+D{r}"
        for col, src in zip("OPQRS", PCOLS):
            f[col] = f"={col}{p}+{src}{r}"
        # Open this month = built and finished, minus businesses lost to earlier raids (BC..BG).
        for col, src, cum in zip("TUVWX", PCOLS, ["BC", "BD", "BE", "BF", "BG"]):
            f[col] = f'=SUMIF($A${FIRST}:$A${LAST},"<="&($A{r}-{src}${P0+2}),{src}${FIRST}:{src}${LAST})-{cum}{p}'
        f["Y"] = f"=SUM(O{r}:S{r})-SUM(BC{r}:BG{r})"
        # Staff on opening: open businesses need their staff; built-not-open ones count as empty spaces.
        f["Z"] = (f'=HQGuards+L{r}*GuardR+M{r}*GuardSHO+MAX(0,N{r}-Y{r})*GuardLOT+'
                  f'IF(StaffOnOpen="Yes",SUMPRODUCT(T{r}:X{r},$E${P0+3}:$I${P0+3})+(Y{r}-SUM(T{r}:X{r}))*GuardLOT,'
                  f'SUMPRODUCT(O{r}:S{r},$E${P0+3}:$I${P0+3}))')
        f["AA"] = f"=MAX(0,Z{r}-AB{p})"
        f["AB"] = f"=AB{p}+AA{r}"
        f["AC"] = f"=B{r}*LandR+C{r}*LandSHO+D{r}*LandLOT"
        f["AD"] = f"=SUMPRODUCT(E{r}:I{r},$E${P0+1}:$I${P0+1})"
        f["AE"] = f"=AA{r}*RecruitCost"
        f["AF"] = f"=AF{p}+K{r}"
        f["AG"] = f"=K{r}*BribeBase*(1+BribeEscalation)^AF{p}"
        f["AH"] = f"=AH{p}*(1+INDEX(FeeGrowth,MATCH(J{r},FeeCodes,0)))"
        f["AI"] = f"=1+(AT{p}-50)/50*TrustEffect"
        f["AJ"] = f"=L{r}*INDEX(FeeAmt,MATCH(J{r},FeeCodes,0))*AH{r}*AI{r}"
        f["AK"] = f"=M{r}*ShopRent*IF(AS{p}>UnsafeHeat,UnsafeRentMult,1)*AI{r}"
        f["AL"] = f"=SUMPRODUCT(T{r}:X{r},$E${P0+4}:$I${P0+4})*AI{r}"
        f["AM"] = f"=AJ{r}+AK{r}+AL{r}"
        f["AN"] = f"=AB{r}*MemberUpkeep"
        f["AO"] = f"=AO{p}-AC{r}-AD{r}-AE{r}-AG{r}+AM{r}-AN{r}"
        f["AP"] = f"=AP{p}*(1+LandGrowth)+AC{r}"
        f["AQ"] = f"=AQ{p}+AD{r}*BizValueShare-SUMPRODUCT(AX{r}:BB{r},$E${P0+1}:$I${P0+1})*BizValueShare"
        # Net Worth: Empty spaces at sale value (solo sim = no land boom, normal spaces) instead of book.
        f["AR"] = f'=AO{r}+AP{r}+AQ{r}+IF(EmptyLandNetWorth="Sale value",AV{r}-AW{r},0)'
        f["BH"] = f"=MIN(RaidThreshold,MAX(0,AS{p}+SUMPRODUCT(T{r}:X{r},$E${P0+5}:$I${P0+5})-HeatCooldown-K{r}*BribeHeatDrop))"
        f["AS"] = f"=IF(BH{r}>=RaidThreshold,RaidResetHeat,BH{r})"
        # Raid: lose the open business type with the highest Suspicion per month (BI = that Suspicion).
        f["BI"] = "=MAX(" + ",".join(f"IF({o}{r}>0,{pc}${P0+5},-999)" for o, pc in zip("TUVWX", PCOLS)) + ")"
        for o, pc, rc, cum in zip("TUVWX", PCOLS, ["AX", "AY", "AZ", "BA", "BB"], ["BC", "BD", "BE", "BF", "BG"]):
            f[rc] = f"=IF(AND(BH{r}>=RaidThreshold,{o}{r}>0,{pc}${P0+5}=BI{r}),1,0)"
            f[cum] = f"={cum}{p}+{rc}{r}"
        f["BJ"] = f'=IF(BH{r}>=RaidThreshold,"RAID","")'
        f["AT"] = (f"=MIN(100,MAX(0,AT{p}+SUMPRODUCT(E{r}:I{r},$E${P0+6}:$I${P0+6})+SUMPRODUCT(T{r}:X{r}-AX{r}:BB{r},$E${P0+7}:$I${P0+7})"
                   f"+L{r}*INDEX(FeeTrust,MATCH(J{r},FeeCodes,0))))")
        f["AU"] = (f'=TRIM(IF(AO{r}<0,"BANKRUPT ","")&IF(AT{r}<=TrustLoss,"TRUST-LOST ","")'
                   f'&IF(Y{r}>N{r},"NOT-ENOUGH-LOTS ","")&IF(K{r}>BribeMaxPerMonth,"TOO-MANY-BRIBES ","")'
                   f'&IF(OR(L{r}>StartResidential+LimitR,M{r}>LimitSHO,N{r}>LimitLOT),"OVER-HALF-MAP",""))')
        f["AV"] = f"=N{r}*LandLOT*(1-SellAgentFee)"
        f["AW"] = f"=AW{p}*(1+LandGrowth)+D{r}*LandLOT"
        for col, val in f.items():
            ws[f"{col}{r}"] = val
        for c in range(1, 48):
            ws.cell(r, c)._style = copy(tmpl_input[c - 1])
        for c in range(48, 63):
            ws.cell(r, c)._style = copy(tmpl_input[44])
    # start row extras
    heads = {"AV": "Empty spaces at sale value ¥", "AW": "Empty spaces at book value ¥",
             "AX": "Raided: stall", "AY": "Raided: restaurant", "AZ": "Raided: bar", "BA": "Raided: entertain.", "BB": "Raided: gambling",
             "BC": "Lost so far: stall", "BD": "Lost so far: restaurant", "BE": "Lost so far: bar", "BF": "Lost so far: entertain.", "BG": "Lost so far: gambling",
             "BH": "Suspicion before raid", "BI": "Most suspicious open type (Suspicion/mo)", "BJ": "Police raid"}
    for col, h in heads.items():
        ws[f"{col}5"] = h; style_like(ws, "AU5", f"{col}5")
        ws[f"{col}6"] = None if col in ("BH", "BI", "BJ") else 0
    for col in ("AV", "AW", "BC", "BD", "BE", "BF", "BG"):
        ws[f"{col}6"] = 0
    ws["BH6"] = None; ws["BI6"] = None
    ws["AX4"] = "POLICE RAIDS (applied, as in the game: the most suspicious open business is lost, Suspicion → 50)"
    ws["Z5"] = "Gang members needed (staff on opening)"
    ws[f"A{LAST+2}"] = "Flags check: a clean plan shows no red flags in column AU. Police raids are applied (columns AX–BJ), like the game. Net Worth counts Empty spaces at sale value (AV) instead of book value (AW)."
    labels = ["Business parameters (linked from Businesses tab, aligned with plan columns E–I)", "Build cost ¥", "Build time (mo)",
              "Gang members", "Expected income ¥", "Suspicion /mo", "Trust on build", "Trust /mo"]
    srccol = ["C", "E", "F", "G", "P", "I", "J", "K"]
    for i in range(8):
        r = P0 + i
        if i == 0:
            ws[f"A{r}"] = labels[0]
        else:
            ws[f"D{r}"] = labels[i]
        for j, col in enumerate(PCOLS):
            ws[f"{col}{r}"] = f"=Businesses!${srccol[i]}${6+j}"


sim_sheet(wb["Sim - Honest"], "18-Month Sim — Honest family",
          "Low fees all year, never gambles, never bribes. Same moves as v9 (40,000-plan search, v1.6 rules); nothing new in months 13–18. v10 numbers and rules.")
sim_sheet(wb["Sim - Greedy"], "18-Month Sim — Greedy family",
          "Same moves as v9; nothing new in months 13–18. v10 numbers and rules.")

# ---------------------------------------------------------------- Sim Summary
ss = wb["Sim Summary"]
ss["B5"] = f"Result (month {MONTHS})"
refs = {6: "AR", 7: "AO", 8: "AM", 9: "AT", 10: "AS", 11: "AB", 12: "Y", 13: "AF"}
for r, col in refs.items():
    ss[f"C{r}"] = f"='Sim - Honest'!{col}{LAST}"
    ss[f"D{r}"] = f"='Sim - Greedy'!{col}{LAST}"
ss["C14"] = f"=MIN('Sim - Honest'!AO{FIRST}:AO{LAST})"; ss["D14"] = f"=MIN('Sim - Greedy'!AO{FIRST}:AO{LAST})"
ss["B17"] = "Police raids"
ss["C17"] = f"=COUNTIF('Sim - Honest'!BJ{FIRST}:BJ{LAST},\"RAID\")"; ss["D17"] = f"=COUNTIF('Sim - Greedy'!BJ{FIRST}:BJ{LAST},\"RAID\")"
style_like(ss, "B16", "B17"); style_like(ss, "C16", "C17"); style_like(ss, "C16", "D17")
ss["C15"] = f"=SUMPRODUCT(--(LEN('Sim - Honest'!AU{FIRST}:AU{LAST})>0))"; ss["D15"] = f"=SUMPRODUCT(--(LEN('Sim - Greedy'!AU{FIRST}:AU{LAST})>0))"
for m in range(0, MONTHS + 1):
    r = 20 + m; sr = 6 + m
    ss[f"B{r}"] = m
    for col, (sh, c) in zip("CDEFGHIJ", [("Honest", "AR"), ("Greedy", "AR"), ("Honest", "AO"), ("Greedy", "AO"),
                                         ("Honest", "AT"), ("Greedy", "AT"), ("Honest", "AS"), ("Greedy", "AS")]):
        ss[f"{col}{r}"] = f"='Sim - {sh}'!{c}{sr}"
        if m > 12:
            style_like(ss, f"{col}32", f"{col}{r}")
    if m > 12:
        style_like(ss, "B32", f"B{r}")

# ---------------------------------------------------------------- Demand Test: mark as v9
dt = wb["Demand Test"]
dt["B3"] = ("Source: demand_sim.py run Nov 7, 2026 · v9 numbers and 12 months (NOT re-run for v10) · 20,000 games per model · static values. "
            "v10 balance: see Simulations/Ninkyo_Sim_Report_v10_2026-11-09.md.")

# ---------------------------------------------------------------- README
r = wb["README"]
r["B2"] = "NINKYŌ 任俠 — Numbers Sheet v10"
r["B3"] = ("Game data + balance model for the Stage 1 MVP · Nov 9, 2026 · matches GDD v2.2 "
           "(v10: 18 months, selling and converting, no guard on empty land, staff on opening; Set 1 from the v10 simulation report)")
r["C42"] = "Coin flip at the start; the first mover starts with less cash (v10: ¥11,150 vs ¥12,000) to make up for picking first every month."
r["C43"] = "Every block bought raises the price of all remaining free blocks by 9% (v10, was 5%). A sale undoes one purchase's rise."
r["C63"] = "v10: sims APPLY police raids like the game (lose the most suspicious open business, Suspicion → 50). Bankruptcy and Trust loss are still only flagged."
r["C55"] = "Bigger businesses take 1–2 months to open. v10: their gang members are hired when the business opens (staff on opening), not when building starts."
insert_at = 52
new = [
    ("RULES DECIDED NOV 9 (playtest changes, v10)", None),
    ("18 months", "Long investments now pay back. Town fills ~month 16 (land boom 9%)."),
    ("Sell land", "Empty spaces only, with or without a business: land price − 3% agent fee; a business on it is lost. A sale undoes one purchase's boom. The rival never sells."),
    ("Convert", "Change a business: new build cost + 25% of the old build cost, 1 month of demolition, then normal build time."),
    ("No guard on empty land", "An Empty space needs no gang member while empty or under construction."),
    ("Staff on opening", "Businesses are built without staff and only open once staffed (hire then)."),
    ("Net Worth", "Empty spaces count at sale value (fixes a last-month sell-off exploit)."),
    ("Balance", "Tuned with varied-habits mirror matches: first mover 50.0% at ¥11,150 (identical bots are a knife-edge here: info only)."),
]
r.insert_rows(insert_at, len(new))
label_font = copy(r["B44"].font); text_font = copy(r["C44"].font); head_font = copy(r["B34"].font)
for i, (a, b) in enumerate(new):
    row = insert_at + i
    r.cell(row, 2, a).font = head_font if b is None else label_font
    if b is not None:
        c = r.cell(row, 3, b); c.font = text_font; c.alignment = copy(r["C44"].alignment)

wb.save(OUT)
print("saved", OUT)
