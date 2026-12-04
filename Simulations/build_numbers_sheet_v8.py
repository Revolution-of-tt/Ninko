"""Build Ninkyō numbers sheet (game data + balance model)."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.utils import get_column_letter as L
from openpyxl.chart import LineChart, Reference
from openpyxl.comments import Comment

OUT = "Ninkyo_Numbers_v8_rebuilt.xlsx"
wb = Workbook()

# ---------- styles ----------
F = "Arial"
f_base = Font(name=F, size=10)
f_in = Font(name=F, size=10, color="0000FF")
f_link = Font(name=F, size=10, color="008000")
f_bold = Font(name=F, size=10, bold=True)
f_h1 = Font(name=F, size=16, bold=True)
f_h2 = Font(name=F, size=12, bold=True)
f_hdr = Font(name=F, size=10, bold=True, color="FFFFFF")
f_note = Font(name=F, size=9, italic=True, color="666666")
fill_hdr = PatternFill("solid", fgColor="1F1F1F")
fill_in = PatternFill("solid", fgColor="FFFF00")
fill_sub = PatternFill("solid", fgColor="EFE8DA")
thin = Side(style="thin", color="BBBBBB")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
YEN = '¥#,##0;(¥#,##0);"-"'
NUM = '#,##0;(#,##0);"-"'
NUM1 = '0.0;(0.0);"-"'
PCT = '0%;(0%);"-"'
MULT = '0.00"x"'
center = Alignment(horizontal="center", vertical="center", wrap_text=True)
wrap = Alignment(wrap_text=True, vertical="top")

def name(n, ref):
    wb.defined_names[n] = DefinedName(n, attr_text=ref)

def hdr(ws, row, col, labels, widths=None, h=30):
    for i, t in enumerate(labels):
        c = ws.cell(row=row, column=col + i, value=t)
        c.font, c.fill, c.alignment, c.border = f_hdr, fill_hdr, center, box
    if h: ws.row_dimensions[row].height = h

def put(ws, ref, v, font=f_base, fmt=None, fill=None, al=None, border=True):
    c = ws[ref]
    c.value = v
    c.font = font
    if fmt: c.number_format = fmt
    if fill: c.fill = fill
    if al: c.alignment = al
    if border: c.border = box
    return c

def widths(ws, d):
    for k, v in d.items():
        ws.column_dimensions[k].width = v

# =====================================================================
# 1. README
# =====================================================================
ws = wb.active
ws.title = "README"
widths(ws, {"A": 3, "B": 28, "C": 90})
ws["B2"] = "NINKYŌ 任俠 — Numbers Sheet v8"; ws["B2"].font = f_h1
ws["B3"] = "Game data + balance model for the Stage 1 MVP · Nov 7, 2026 · matches GDD v1.9 (v8: adds starting fee level)"
ws["B3"].font = f_note
r = 5
ws.cell(r, 2, "HOW TO USE").font = f_h2; r += 1
for a, b in [
    ("1. Change inputs", "Edit only BLUE cells (yellow fill = most important levers). Every other number is a formula and updates by itself."),
    ("2. Check balance", "Open 'Balance Check' to see payback months and risk for every business. Anything outside the target shows CHECK."),
    ("3. Test a strategy", "Edit the month-by-month plan on 'Sim - Honest' or 'Sim - Greedy' (columns B–K). 'Sim Summary' compares them."),
    ("4. Hand to code", "Settings, Map, Businesses, Income and Rival are laid out as plain tables so they can be converted to data files for the game."),
]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; ws.cell(r, 3).alignment = wrap; r += 1
r += 1
ws.cell(r, 2, "COLOR CODE").font = f_h2; r += 1
for txt, font, fill in [("Blue text = input you can change", f_in, None),
                        ("Blue on yellow = key balance lever / plan input", f_in, fill_in),
                        ("Black text = formula (don't overwrite)", f_base, None),
                        ("Green text = linked from another tab", f_link, None)]:
    c = ws.cell(r, 2, txt); c.font = font
    if fill: c.fill = fill
    r += 1
r += 1
ws.cell(r, 2, "UNITS").font = f_h2; r += 1
for a, b in [("Money", "Yen (¥) as simple game numbers. Not historically calibrated: easy to read and balance. Change all prices together to rescale."),
             ("Time", "1 turn = 1 month. 1 game = 12 months."),
             ("Meters", "Trust and Suspicion run 0–100. Gang members are whole people.")]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; r += 1
r += 1
ws.cell(r, 2, "TABS").font = f_h2; r += 1
for a, b in [("Settings", "Starting values and global rules (gang members, demand, Suspicion, bribes, Trust, land, fights)."),
             ("Map", "Town ingredients (random each game), one sample town, and price and guards for every block."),
             ("Businesses", "The 5 business types: cost, build time, gang members, income, Suspicion, Trust and demand swing."),
             ("Income", "Protection fee levels (¥ vs Trust), shop rent and real estate growth."),
             ("Rival", "Rival starting values (same as player) and its simple decision rules."),
             ("Balance Check", "Payback months, risk and reward for every investment, checked against the targets."),
             ("Sim - Honest / Sim - Greedy", "Two scripted 12-month playthroughs using every rule above."),
             ("Fights", "Stage 2 fight rules: win-chance calculator, odds grid, raid value per business, simulation results."),
             ("Demand Test", "What one random town roll per month does to luck, risk and balance (simulation results)."),
             ("Sim Summary", "Side-by-side results and charts. (Sims cover the Stage 1 economy; fights are not simulated here.)")]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; r += 1
r += 1
ws.cell(r, 2, "RULES DECIDED NOV 6").font = f_h2; r += 1
for a, b in [("Fair start", "Both families start with identical values. The town is random but shared; no rule depends on distance from HQ."),
             ("Taking a block", "Every block you take must be BOUGHT (land price) AND guarded by gang members. Land you own counts toward Net Worth and grows in value."),
             ("Gang members", "Hired like employees: one-time recruit cost + monthly salary, paid even when free. Shown as working / total. A business's gang members also guard its block."),
             ("Bribes", "Both families can bribe from Stage 1. Each bribe costs more than the last."),
             ("Risk = reward", "Higher-income businesses demand more money, gang members, build time, Suspicion and Trust, and swing harder with demand."),
             ("Demand", "One roll for the whole town each month (Slow/Normal/Busy), shared by every business and both families. Each business type keeps its own swing size."),
             ("Fees", "Protection fees are ¥ vs Trust only (household growth removed)."),
             ("Turn order", "Coin flip at the start; the first mover starts with less cash (¥9,350 vs ¥10,000) and moves first every month."),
             ("Land boom", "Every block bought raises the price of all remaining free blocks by 5%."),
             ("Fights", "Only free gang members fight. Rival gang members, guards and Net Worth are visible; cash is hidden. Raid first, Takeover later.")]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; ws.cell(r, 3).alignment = wrap; r += 1
r += 1
ws.cell(r, 2, "NEW ASSUMPTIONS (please review)").font = f_h2; r += 1
for a, b in [("Trust pays", "Trust now affects ALL income: Trust 100 = +20%, Trust 50 = normal, Trust 0 = −20% (Settings › Trust income effect). Without this, Trust only mattered as a loss condition. Set it to 0% to switch off."),
             ("Build time", "Bigger businesses take 1–2 months to open. Their gang members are hired (and paid) from the month construction starts."),
             ("Auto-hiring", "In the sims, gang members are hired automatically when a plan needs more. In the game, the player recruits manually."),
             ("HQ", "HQ is worth ¥5,000 toward Net Worth and needs 2 guards.")]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; ws.cell(r, 3).alignment = wrap; r += 1
r += 1
ws.cell(r, 2, "SIM SIMPLIFICATIONS").font = f_h2; r += 1
for a, b in [("Demand", "Sims use the EXPECTED demand result (average of Slow/Normal/Busy). The Demand Test tab shows what random town rolls do."),
             ("Empty spaces", "Sims assume normal empty spaces (not busy, not watched). Balance Check covers busy and watched space."),
             ("Fees", "One protection fee level applies to all your village blocks."),
             ("Raids & losses", "Sims FLAG raids, bankruptcy and Trust loss but do not apply their consequences. A clean plan has no flags."),
             ("Rival", "The rival is not simulated here; the two sims stand in for two families playing different styles."),
             ("Solo economy", "The sims have no rival, no coin flip and no land boom: they check the economy alone. Real games end lower (~¥90k each) because land costs more. Fairness is checked in the game with npm run balance.")]:
    ws.cell(r, 2, a).font = f_bold; ws.cell(r, 3, b).font = f_base; ws.cell(r, 3).alignment = wrap; r += 1

# =====================================================================
# 2. SETTINGS
# =====================================================================
ws = wb.create_sheet("Settings")
widths(ws, {"A": 3, "B": 34, "C": 14, "D": 14, "E": 70})
ws["B2"] = "Settings — starting values & global rules"; ws["B2"].font = f_h1
ws["B3"] = "Blue = editable. Both families use these same values (fair start)."; ws["B3"].font = f_note
hdr(ws, 5, 2, ["Parameter", "Value", "Unit", "Notes"])
settings = [
    ("START", None),
    ("StartCash", "Starting cash", 10000, "¥", YEN, "Enough for a few small moves, not enough for a gambling den (¥14,200 all-in) until ~month 5.", True),
    ("StartMembers", "Starting gang members", 6, "people", NUM, "HQ (2) + 2 village blocks (1 each) = 4 working, so 2 are free on day one.", False),
    ("StartTrust", "Starting Trust", 50, "0–100", NUM, "50 = neutral (no income bonus or penalty).", False),
    ("StartFeeLevel", "Starting protection fee level", "M", "L / M / H", None, "Fees start at Mid for both families.", False),
    ("StartHeat", "Starting Suspicion", 10, "0–100", NUM, "", False),
    ("StartResidential", "Starting village blocks", 2, "blocks", NUM, "Placed at random, like everything else.", False),
    ("HQValue", "HQ value (counts in Net Worth)", 5000, "¥", YEN, "", False),
    ("HQGuards", "Gang members needed to guard HQ", 2, "people", NUM, "", False),
    ("Months", "Game length", 12, "months", NUM, "", False),
    ("MEMBERS (like employees)", None),
    ("RecruitCost", "Recruit cost (one-time)", 300, "¥/gang member", YEN, "Hiring cost per new gang member.", True),
    ("MemberUpkeep", "Member salary", 100, "¥/gang member/mo", YEN, "Paid every month for every gang member, working or free.", True),
    ("DEMAND (one town roll each month, shared by everyone)", None),
    ("ProbSlow", "Chance of Slow month", 0.25, "%", PCT, "Shown at the start of the month in the Street Report.", False),
    ("ProbBusy", "Chance of Busy month", 0.25, "%", PCT, "", False),
    ("ProbNormal", "Chance of Normal month", "=1-ProbSlow-ProbBusy", "%", PCT, "Formula: whatever is left.", None),
    ("TrafficBonus", "Bonus space bonus", 0.30, "% income", PCT, "Businesses on empty spaces sharing a side with the station or shrine.", True),
    ("SUSPICION (police)", None),
    ("HeatCooldown", "Suspicion cools down per month", 5, "points/mo", NUM, "Natural cooling, so Suspicion isn't permanent.", True),
    ("PoliceHeatMult", "Suspicion multiplier on watched space", 1.5, "x", MULT, "Empty spaces within 1 block (incl. diagonal) of the police box. Applies ONLY to Suspicion going up (a restaurant still calms −2).", False),
    ("RaidThreshold", "Raid at Suspicion", 100, "0–100", NUM, "Police raid: lose your most suspicious business.", False),
    ("RaidResetHeat", "Suspicion after a raid", 50, "0–100", NUM, "", False),
    ("WarnAt", "Raid warning from", 80, "0–100", NUM, "Screens warn when Suspicion reaches this.", False),
    ("BRIBES (both families, from Stage 1)", None),
    ("BribeBase", "First bribe cost", 2000, "¥", YEN, "", True),
    ("BribeEscalation", "Cost increase per bribe", 0.5, "%", PCT, "Each bribe costs 50% more than the last (2,000 › 3,000 › 4,500…).", True),
    ("BribeHeatDrop", "Suspicion removed per bribe", 25, "points", NUM, "", True),
    ("BribeMaxPerMonth", "Max bribes per month", 1, "per month", NUM, "", False),
    ("TRUST (townspeople)", None),
    ("TrustEffect", "Trust income effect", 0.20, "% at 0 / 100", PCT, "NEW ASSUMPTION. Income x (1 + (Trust−50)/50 x this). Trust 100 = +20%, Trust 0 = −20%. Set 0% to disable.", True),
    ("TrustLoss", "Lose the game at Trust", 0, "0–100", NUM, "", False),
    ("TURN ORDER & LAND BOOM (chosen Nov 7 from 8,000 mirror-match games)", None),
    ("CoinFlip", "Coin flip decides who moves first", "Yes", "", None, "The winner moves first every month for the whole game.", False),
    ("FirstMoverStartCash", "First mover's starting cash", 9350, "¥", YEN, "Compensates the first-pick advantage. Tuned: 52.4% first-mover wins (±3% luck). The second mover starts with Starting cash. Re-check with npm run balance after any number change.", True),
    ("PriceRisePerBlockSold", "Land boom: price rise per block sold", 0.05, "% per sale", PCT, "Each block bought by either family raises the price of every remaining free block by this % (compounding). Keeps the town open until ~month 11.5.", True),
    ("TOWN GENERATOR", None),
    ("MinBonusSpaces", "Minimum bonus spaces per town", 4, "spaces", NUM, "The random town is re-rolled until it has at least this many ×1.3 spaces.", False),
    ("MinHqDistance", "Minimum distance between HQs", 2, "blocks", NUM, "Diagonal steps count as 1. 2 = HQs can't touch, not even diagonally.", False),
    ("LAND & NET WORTH", None),
    ("LandGrowth", "Land value growth", 0.02, "% per month", PCT, "All owned land (incl. HQ) grows in value each month.", False),
    ("BizValueShare", "Business value in Net Worth", 0.70, "% of build cost", PCT, "Building converts cash to a business worth 70% of what you paid.", False),
    ("PrimeLandMult", "Price of a bonus space", 1.5, "x", MULT, "Empty spaces only.", False),
    ("PoliceLandMult", "Price of a watched space", 0.7, "x", MULT, "Cheaper, but more Suspicion. Empty spaces only.", False),
    ("SHOPS", None),
    ("ShopRent", "Rent per shop block", 900, "¥/mo", YEN, "Fixed rent from shops on a block you own.", True),
    ("UnsafeHeat", "Shops struggle above Suspicion", 70, "0–100", NUM, "", False),
    ("UnsafeRentMult", "Rent multiplier when unsafe", 0.5, "x", MULT, "Half rent while your Suspicion is above the line.", False),
    ("FIGHTS (Stage 2)", None),
    ("FightHome", "Defender home advantage", 1.35, "x", MULT, "Defense is multiplied by this. Tested Nov 6.", True),
    ("FightSharpness", "Odds sharpness", 2, "power", NUM, "Win chance = A^k / (A^k + (home x D)^k). Higher = numbers matter more.", False),
    ("FightResponse", "Share of defender's free gang members who help", 0.75, "%", PCT, "The family comes to help. Defense = guards + this x free gang members.", True),
    ("FightPrepCost", "Preparation cost per fighter", 200, "¥", YEN, "Paid by the attacker win or lose.", True),
    ("FightHeatAtt", "Suspicion for the attacker", 20, "points", NUM, "", True),
    ("FightHeatDef", "Suspicion for the defender", 5, "points", NUM, "", False),
    ("FightTrustAtt", "Trust lost by the attacker", 4, "points", NUM, "Extra cost on village blocks: to be tested.", True),
    ("FightWinInjAtt", "Injured if attacker wins: attacker", 0.2, "% of fighters", PCT, "", False),
    ("FightWinInjDef", "Injured if attacker wins: defender", 0.5, "% of defenders", PCT, "", False),
    ("FightLoseInjAtt", "Injured if attacker loses: attacker", 0.5, "% of fighters", PCT, "", False),
    ("FightLoseInjDef", "Injured if attacker loses: defender", 0.2, "% of defenders", PCT, "", False),
    ("InjuryMonths", "Injury length", 2, "months", NUM, "Injured gang members can't work but are still paid.", False),
    ("RaidCloseMonths", "Raid: target business closed", 2, "months", NUM, "", True),
    ("RaidStealMonths", "Raid: cash stolen", 1, "months of its income", '0.0', "Capped by the defender's cash.", True),
    ("FightMaxPerMonth", "Fights per family per month", 1, "per month", NUM, "", False),
    ("FightFirstMonth", "First month fights allowed", 3, "month", NUM, "Grace period so both families can set up.", False),
]
r = 6
for s in settings:
    if s[1] is None:
        c = ws.cell(r, 2, s[0]); c.font = f_bold
        for col in range(2, 6): ws.cell(r, col).fill = fill_sub
        r += 1; continue
    key, label, val, unit, fmt, note, lever = s
    put(ws, f"B{r}", label)
    font = f_base if lever is None else f_in
    put(ws, f"C{r}", val, font=font, fmt=fmt, fill=fill_in if lever else None)
    put(ws, f"D{r}", unit)
    put(ws, f"E{r}", note, font=f_note, al=wrap)
    name(key, f"Settings!$C${r}")
    r += 1
ws.freeze_panes = "B6"

# =====================================================================
# 3. MAP
# =====================================================================
ws = wb.create_sheet("Map")
ws["B2"] = "Map — Hanabishi-chō (8×5, a new random town every game)"; ws["B2"].font = f_h1
ws["B3"] = "Below is ONE sample town (the one in the wireframes). The game shuffles the same ingredients every game. Edit codes in the grid to try another layout; flags and prices update."
ws["B3"].font = f_note
grid = [
    ["R",   "LOT", "LOT", "FAC", "LOT", "R",   "LOT", "PORT"],
    ["LOT", "HQ",  "SHR", "LOT", "R",   "LOT", "SHO", "R"],
    ["R",   "LOT", "LOT", "LOT", "STN", "LOT", "R",   "LOT"],
    ["SHO", "LOT", "R",   "KOB", "LOT", "LOT", "HQ",  "R"],
    ["LOT", "R",   "LOT", "LOT", "OFF", "R",   "LOT", "LOT"],
]
zone_colors = {"R": "E8DCC2", "LOT": "FFFFFF", "SHO": "C9D8B6", "STN": "7A7A7A",
               "SHR": "D9534F", "KOB": "5B7DB1", "HQ": "1F1F1F", "FAC": "BFBFBF", "OFF": "BFBFBF", "PORT": "BFBFBF"}
for j in range(8):
    c = ws.cell(5, 3 + j, "ABCDEFGH"[j]); c.font = f_bold; c.alignment = center
for i in range(5):
    c = ws.cell(6 + i, 2, i + 1); c.font = f_bold; c.alignment = center
    ws.row_dimensions[6 + i].height = 30
    for j in range(8):
        z = grid[i][j]
        c = ws.cell(6 + i, 3 + j, z)
        c.font = Font(name=F, size=10, bold=True, color="FFFFFF" if z in ("STN", "HQ", "KOB", "SHR") else "0000FF")
        c.fill = PatternFill("solid", fgColor=zone_colors[z]); c.alignment = center; c.border = box
name("MapGrid", "Map!$C$6:$J$10")
ws.cell(11, 3, "HQ at B2 = you · HQ at G4 = rival (random each game)").font = f_note

# Zone table (right of grid)
zr = 5
ZC = 15  # column O
ws.cell(zr - 1, ZC, "Town ingredients").font = f_h2
hdr(ws, zr, ZC, ["Code", "Zone", "Can take?", "Can build?", "Base price ¥", "Guards", "Count per town", "Role"])
zones = [
    ("R", "Village", "Y", "N", 1500, 1, 10, "Protection fees · each family starts with 2"),
    ("SHO", "Shops", "Y", "N", 4000, 2, 2, "Shop rent"),
    ("LOT", "Empty space", "Y", "Y", 1000, 1, 20, "Build a business · bonus (×1.3) / watched by position"),
    ("HQ", "Headquarters", "N", "N", None, None, 2, "Start-owned. Losing it = defeat"),
    ("STN", "Station", "N", "N", None, None, 1, "Empty spaces sharing a side with it get ×1.3 income"),
    ("SHR", "Shrine", "N", "N", None, None, 1, "Empty spaces sharing a side with it get ×1.3 income"),
    ("KOB", "Police box", "N", "N", None, None, 1, "Empty spaces within 1 block are watched (Suspicion ×1.5)"),
    ("FAC", "Factory", "N", "N", None, None, 1, "Scenery (customer source)"),
    ("OFF", "Offices", "N", "N", None, None, 1, "Scenery (customer source)"),
    ("PORT", "Port", "N", "N", None, None, 1, "Scenery (customer source)"),
]
for k, z in enumerate(zones):
    rr = zr + 1 + k
    for m, v in enumerate(z):
        col = ZC + m
        fmt = YEN if m == 4 else (NUM if m in (5, 6) else None)
        font = f_in if m in (2, 3, 4, 5, 6) and v is not None else f_base
        put(ws, f"{L(col)}{rr}", v if v is not None else "-", font=font, fmt=fmt)
put(ws, f"{L(ZC+4)}{zr+4}", "=HQValue", font=f_link, fmt=YEN)
put(ws, f"{L(ZC+5)}{zr+4}", "=HQGuards", font=f_link, fmt=NUM)
zfirst, zlast = zr + 1, zr + len(zones)
cL = lambda off: L(ZC + off)
name("ZoneCodes", f"Map!${cL(0)}${zfirst}:${cL(0)}${zlast}")
name("ZoneNames", f"Map!${cL(1)}${zfirst}:${cL(1)}${zlast}")
name("ZoneCanTake", f"Map!${cL(2)}${zfirst}:${cL(2)}${zlast}")
name("ZoneCanBuild", f"Map!${cL(3)}${zfirst}:${cL(3)}${zlast}")
name("ZoneLand", f"Map!${cL(4)}${zfirst}:${cL(4)}${zlast}")
name("ZoneGuards", f"Map!${cL(5)}${zfirst}:${cL(5)}${zlast}")
name("ZoneCount", f"Map!${cL(6)}${zfirst}:${cL(6)}${zlast}")
name("LandR", f"Map!${cL(4)}${zfirst}"); name("LandSHO", f"Map!${cL(4)}${zfirst+1}"); name("LandLOT", f"Map!${cL(4)}${zfirst+2}")
name("GuardR", f"Map!${cL(5)}${zfirst}"); name("GuardSHO", f"Map!${cL(5)}${zfirst+1}"); name("GuardLOT", f"Map!${cL(5)}${zfirst+2}")
for col, w in zip("BCDEFGHIJKLM", [8, 9, 9, 13, 9, 11, 9, 9, 9, 9, 11, 8]):
    ws.column_dimensions[col].width = w
for col, w in zip("OPQRSTUV", [9, 14, 10, 10, 12, 9, 12, 40]):
    ws.column_dimensions[col].width = w

# Block table
br0 = 15
ws.cell(br0 - 1, 2, "All 40 blocks (sample town)").font = f_h2
hdr(ws, br0, 2, ["Block", "Col #", "Row #", "Zone name", "Code", "Start owner", "Can take?", "Can build?",
                 "×1.3 bonus?", "Watched?", "Price ¥", "Guards"])
first = br0 + 1
owners = {"B2": "You", "A1": "You", "A3": "You", "G4": "Rival", "H2": "Rival", "H4": "Rival"}
k = 0
for i in range(5):
    for j in range(8):
        rr = first + k; k += 1
        blk = f"{'ABCDEFGH'[j]}{i+1}"
        put(ws, f"B{rr}", blk)
        put(ws, f"C{rr}", j + 1, fmt=NUM); put(ws, f"D{rr}", i + 1, fmt=NUM)
        put(ws, f"F{rr}", f"=INDEX(MapGrid,D{rr},C{rr})")
        put(ws, f"E{rr}", f"=INDEX(ZoneNames,MATCH(F{rr},ZoneCodes,0))")
        put(ws, f"G{rr}", owners.get(blk, "-"), font=f_in)
        put(ws, f"H{rr}", f'=IF(G{rr}<>"-","Owned",INDEX(ZoneCanTake,MATCH(F{rr},ZoneCodes,0)))')
        put(ws, f"I{rr}", f"=INDEX(ZoneCanBuild,MATCH(F{rr},ZoneCodes,0))")
        def nb(di, dj):
            conds = []
            if di == -1: conds.append(f"D{rr}>1")
            if di == 1: conds.append(f"D{rr}<5")
            if dj == -1: conds.append(f"C{rr}>1")
            if dj == 1: conds.append(f"C{rr}<8")
            cell = f"INDEX(MapGrid,D{rr}{'+1' if di==1 else ('-1' if di==-1 else '')},C{rr}{'+1' if dj==1 else ('-1' if dj==-1 else '')})"
            cond = "AND(" + ",".join(conds) + ")" if len(conds) > 1 else conds[0]
            return cond, cell
        orth = [nb(-1, 0), nb(1, 0), nb(0, -1), nb(0, 1)]
        tparts = [f'IF({c},OR({cell}="STN",{cell}="SHR"),FALSE)' for c, cell in orth]
        put(ws, f"J{rr}", f'=IF(I{rr}="Y",IF(OR({",".join(tparts)}),"Y","N"),"-")')
        allnb = [nb(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if not (a == 0 and b == 0)]
        pparts = [f'IF({c},{cell}="KOB",FALSE)' for c, cell in allnb]
        put(ws, f"K{rr}", f'=IF(I{rr}="Y",IF(OR({",".join(pparts)}),"Y","N"),"-")')
        put(ws, f"L{rr}", f'=IF(H{rr}="Y",INDEX(ZoneLand,MATCH(F{rr},ZoneCodes,0))*IF(J{rr}="Y",PrimeLandMult,1)*IF(K{rr}="Y",PoliceLandMult,1),"-")', fmt=YEN)
        put(ws, f"M{rr}", f'=IF(OR(H{rr}="Y",H{rr}="Owned"),INDEX(ZoneGuards,MATCH(F{rr},ZoneCodes,0)),"-")', fmt=NUM)
last = first + 39
blk_rng = lambda c: f"Map!${c}${first}:${c}${last}"
name("BlkZone", blk_rng("F")); name("BlkOwner", blk_rng("G"))
name("BlkBusy", blk_rng("J")); name("BlkWatched", blk_rng("K")); name("BlkLand", blk_rng("L"))

# Ingredient check
fc = 18
ws.cell(fc - 1, 15, "Ingredient check (sample town vs recipe)").font = f_h2
hdr(ws, fc, 15, ["Item", "", "In grid", "Recipe", "OK?"], h=None)
for k2, (lab, code) in enumerate([("Villages", "R"), ("Shops", "SHO"), ("Empty spaces", "LOT"), ("HQs", "HQ"), ("Station", "STN"),
                                  ("Shrine", "SHR"), ("Police box", "KOB")]):
    rr = fc + 1 + k2
    put(ws, f"O{rr}", lab); ws.merge_cells(f"O{rr}:P{rr}")
    put(ws, f"Q{rr}", f'=COUNTIF(MapGrid,"{code}")', fmt=NUM)
    put(ws, f"R{rr}", f'=INDEX(ZoneCount,MATCH("{code}",ZoneCodes,0))', fmt=NUM)
    put(ws, f"S{rr}", f'=IF(Q{rr}=R{rr},"✓","CHECK")')
rr = fc + 9
for lab, f in [("Bonus spaces in this town", 'COUNTIF(BlkBusy,"Y")'), ("Watched spaces in this town", 'COUNTIF(BlkWatched,"Y")'),
               ("Free village blocks to buy", 'COUNTIFS(BlkZone,"R",BlkOwner,"-")')]:
    put(ws, f"O{rr}", lab); ws.merge_cells(f"O{rr}:P{rr}")
    put(ws, f"Q{rr}", "=" + f, fmt=NUM); rr += 1
ws.cell(rr + 1, 15, "Why random is fair: same board for both, buy anywhere, no rule depends on distance from HQ.").font = f_note
# Fair-share limits used by the sims (half of what's buyable)
put(ws, f"O{rr+3}", "Sim fair-share limits (half the town)", font=f_bold); ws.merge_cells(f"O{rr+3}:P{rr+3}")
put(ws, f"O{rr+4}", "Villages to buy"); put(ws, f"Q{rr+4}", f"=ROUNDDOWN((INDEX(ZoneCount,1)-2*StartResidential)/2,0)", fmt=NUM)
put(ws, f"O{rr+5}", "Shops"); put(ws, f"Q{rr+5}", "=ROUNDDOWN(INDEX(ZoneCount,2)/2,0)", fmt=NUM)
put(ws, f"O{rr+6}", "Empty spaces"); put(ws, f"Q{rr+6}", "=ROUNDDOWN(INDEX(ZoneCount,3)/2,0)", fmt=NUM)
name("LimitR", f"Map!$Q${rr+4}"); name("LimitSHO", f"Map!$Q${rr+5}"); name("LimitLOT", f"Map!$Q${rr+6}")
ws.freeze_panes = "A5"


# =====================================================================
# 4. BUSINESSES
# =====================================================================
ws = wb.create_sheet("Businesses")
ws["B2"] = "Businesses — the 5 types (low risk › high risk)"; ws["B2"].font = f_h1
ws["B3"] = ("Higher income demands more of everything: money, gang members, build time, Suspicion, Trust, and a bigger demand swing. "
            "Gang members listed here also guard the block.")
ws["B3"].font = f_note
cols = ["Business", "Code", "Risk tier", "Build cost ¥", "Build time (mo)", "Gang members", "Base income ¥/mo",
        "Suspicion /mo", "Trust on build", "Trust /mo", "Slow x", "Busy x", "On bonus space ¥/mo",
        "Expected x", "Expected income ¥/mo", "Member salaries ¥/mo", "Net ¥/mo", "Net per gang member ¥/mo", "Notes"]
hdr(ws, 5, 2, cols)
biz = [
    ("Street stall / yatai", "stall", "1 · Very low", 500, 0, 1, 400, 0, 1, 0, 0.90, 1.10, "Y",
     "Tekiya roots. Opens same month. Steady, tiny, safe."),
    ("Restaurant", "rest", "2 · Low", 2500, 1, 1, 900, -2, 2, 1, 0.85, 1.15, "Y",
     "Calms the district (lowers Suspicion). Townspeople like it."),
    ("Bar", "bar", "3 · Medium", 4000, 1, 2, 1600, 3, 0, 0, 0.75, 1.30, "Y",
     "Solid earner with a little Suspicion."),
    ("Entertainment venue", "ent", "4 · High", 8000, 2, 3, 3600, 7, -3, 0, 0.65, 1.40, "N",
     "Big income, slow to open, noticeable Suspicion."),
    ("Gambling den", "gam", "5 · Very high", 12000, 2, 4, 6100, 15, -8, -1, 0.50, 1.60, "N",
     "Bakuto roots. Best income, wild swings, heavy Suspicion, hurts Trust."),
]
for k, b in enumerate(biz):
    rr = 6 + k
    (nm, code, tier, cost, t, mem, inc, heat, tb, tm, slow, busy, alley, note) = b
    put(ws, f"B{rr}", nm, font=f_bold); put(ws, f"C{rr}", code); put(ws, f"D{rr}", tier)
    for col, v, fmt in [("E", cost, YEN), ("F", t, NUM), ("G", mem, NUM), ("H", inc, YEN), ("I", heat, NUM),
                        ("J", tb, NUM), ("K", tm, NUM), ("L", slow, MULT), ("M", busy, MULT)]:
        put(ws, f"{col}{rr}", v, font=f_in, fmt=fmt, fill=fill_in if col in ("E", "H", "I") else None)
    put(ws, f"N{rr}", f"=P{rr}*(1+TrafficBonus)", fmt=YEN)
    put(ws, f"O{rr}", f"=ProbSlow*L{rr}+ProbNormal*1+ProbBusy*M{rr}", fmt='0.000"x"')
    put(ws, f"P{rr}", f"=H{rr}*O{rr}", fmt=YEN)
    put(ws, f"Q{rr}", f"=G{rr}*MemberUpkeep", fmt=YEN)
    put(ws, f"R{rr}", f"=P{rr}-Q{rr}", fmt=YEN)
    put(ws, f"S{rr}", f"=R{rr}/G{rr}", fmt=YEN)
    put(ws, f"T{rr}", note, font=f_note, al=wrap)
widths(ws, {"A": 3, "B": 22, "C": 7, "D": 13, "E": 11, "F": 9, "G": 9, "H": 12, "I": 8, "J": 9, "K": 8,
            "L": 8, "M": 8, "N": 8, "O": 10, "P": 12, "Q": 11, "R": 11, "S": 12, "T": 48})
for col, key in [("B", "Name"), ("C", "Code"), ("E", "Cost"), ("F", "Time"), ("G", "Staff"), ("H", "Income"),
                 ("I", "Heat"), ("J", "TrustBuild"), ("K", "TrustMo"), ("L", "Slow"), ("M", "Busy"),
                 ("O", "ExpMult"), ("P", "ExpIncome"), ("R", "Net")]:
    name(f"Biz{key}", f"Businesses!${col}$6:${col}$10")

# Demand table
ws["B13"] = "Monthly income by demand roll (normal empty space)"; ws["B13"].font = f_h2
hdr(ws, 14, 2, ["Business", "Slow ¥", "Normal ¥", "Busy ¥", "Swing (Busy − Slow) ¥", "Swing % of normal"])
for k in range(5):
    rr = 15 + k; src = 6 + k
    put(ws, f"B{rr}", f"=B{src}", font=f_link)
    put(ws, f"C{rr}", f"=H{src}*L{src}", fmt=YEN); put(ws, f"D{rr}", f"=H{src}", fmt=YEN)
    put(ws, f"E{rr}", f"=H{src}*M{src}", fmt=YEN); put(ws, f"F{rr}", f"=E{rr}-C{rr}", fmt=YEN)
    put(ws, f"G{rr}", f"=F{rr}/D{rr}", fmt=PCT)
ws.freeze_panes = "C6"

# =====================================================================
# 5. INCOME
# =====================================================================
ws = wb.create_sheet("Income")
widths(ws, {"A": 3, "B": 26, "C": 16, "D": 18, "E": 20, "F": 18, "G": 54})
ws["B2"] = "Income — protection fees, shop rent, real estate"; ws["B2"].font = f_h1
ws["B4"] = "Protection fee levels (per village block) — ¥ vs Trust"; ws["B4"].font = f_h2
hdr(ws, 5, 2, ["Level", "Code", "Fee ¥/block/mo", "Trust /block/mo", "Households /mo (off)", "Notes"])
fees = [("Low", "L", 250, 1, 0.0, "Fair protection: less cash, Trust rises (Trust boosts ALL income)."),
        ("Mid", "M", 400, 0, 0.0, "Neutral."),
        ("High", "H", 600, -1, 0.0, "Squeeze: fast cash, Trust falls (and with it all income).")]
for k, f in enumerate(fees):
    rr = 6 + k
    put(ws, f"B{rr}", f[0], font=f_bold); put(ws, f"C{rr}", f[1], al=center)
    put(ws, f"D{rr}", f[2], font=f_in, fmt=YEN, fill=fill_in)
    put(ws, f"E{rr}", f[3], font=f_in, fmt=NUM, fill=fill_in)
    put(ws, f"F{rr}", f[4], font=f_in, fmt='+0%;-0%;0%')
    put(ws, f"G{rr}", f[5], font=f_note, al=wrap)
name("FeeCodes", "Income!$C$6:$C$8"); name("FeeAmt", "Income!$D$6:$D$8")
name("FeeTrust", "Income!$E$6:$E$8"); name("FeeGrowth", "Income!$F$6:$F$8")

ws["B11"] = "Village block payback by fee level"; ws["B11"].font = f_h2
hdr(ws, 12, 2, ["Level", "Cash outlay ¥", "Net ¥/mo (month 1)", "Payback (months)", "Fee per month ¥", "Trust after 12 mo (per block)"])
for k in range(3):
    rr = 13 + k; src = 6 + k
    put(ws, f"B{rr}", f"=B{src}", font=f_link)
    put(ws, f"C{rr}", "=LandR+GuardR*RecruitCost", fmt=YEN)
    put(ws, f"D{rr}", f"=D{src}-GuardR*MemberUpkeep", fmt=YEN)
    put(ws, f"E{rr}", f"=IF(D{rr}>0,C{rr}/D{rr},\"never\")", fmt=NUM1)
    put(ws, f"F{rr}", f"=D{src}*(1+F{src})^12", fmt=YEN)
    put(ws, f"G{rr}", f"=E{src}*12", fmt='+0;-0;0')
ws["B16"] = "Land counts toward Net Worth, so buying a block does not lower Net Worth; payback here is about cash."
ws["B16"].font = f_note

ws["B18"] = "Shops & real estate"; ws["B18"].font = f_h2
hdr(ws, 19, 2, ["Item", "Value", "Unit", "", "", "Notes"])
rows = [("Shop rent per block", "=ShopRent", YEN, "¥/mo", "Linked from Settings."),
        ("Guards per shop block", "=GuardSHO", NUM, "people", "Linked from Map."),
        ("Land price per shop block", "=LandSHO", YEN, "¥", "Linked from Map."),
        ("Net rent per block", "=ShopRent-GuardSHO*MemberUpkeep", YEN, "¥/mo", "Rent minus guard salaries."),
        ("Shop block payback", "=(LandSHO+GuardSHO*RecruitCost)/(ShopRent-GuardSHO*MemberUpkeep)", NUM1, "months", "Halves when Suspicion is above the unsafe line."),
        ("Land value growth", "=LandGrowth", PCT, "per month", "All owned land."),
        ("Land value after 12 months", "=(1+LandGrowth)^12-1", PCT, "gain", "A ¥1,000 empty space is worth this much more by year end.")]
for k, (lab, f, fmt, unit, note) in enumerate(rows):
    rr = 20 + k
    put(ws, f"B{rr}", lab)
    put(ws, f"C{rr}", f, font=f_link if f.count("=") == 1 and f[1:].isidentifier() else f_base, fmt=fmt)
    put(ws, f"D{rr}", unit); put(ws, f"G{rr}", note, font=f_note)

# =====================================================================
# 6. RIVAL
# =====================================================================
ws = wb.create_sheet("Rival")
widths(ws, {"A": 3, "B": 10, "C": 40, "D": 44, "E": 14, "F": 12, "G": 40})
ws["B2"] = "Rival — generic rule-based family (MVP)"; ws["B2"].font = f_h1
ws["B3"] = "Same starting values and same rules as the player. Each month it runs down this list, does the first action that applies, then starts again from the top, as many times as its cash allows (no limit)."
ws["B3"].font = f_note
ws["B5"] = "Starting values (linked from Settings = fair)"; ws["B5"].font = f_h2
hdr(ws, 6, 2, ["", "Item", "Rival", "Player", "Equal?"])
for k, (lab, nm) in enumerate([("Cash", "StartCash"), ("Gang members", "StartMembers"), ("Trust", "StartTrust"),
                               ("Suspicion", "StartHeat"), ("Village blocks", "StartResidential"), ("HQ value", "HQValue")]):
    rr = 7 + k
    put(ws, f"C{rr}", lab)
    put(ws, f"D{rr}", f"={nm}", font=f_link, fmt=YEN if nm in ("StartCash", "HQValue") else NUM)
    put(ws, f"E{rr}", f"={nm}", font=f_link, fmt=YEN if nm in ("StartCash", "HQValue") else NUM)
    put(ws, f"F{rr}", f'=IF(D{rr}=E{rr},"✓","CHECK")', al=center)

ws["B14"] = "Decision rules (priority order)"; ws["B14"].font = f_h2
hdr(ws, 15, 2, ["Priority", "If…", "Then…", "Threshold", "Unit", "Notes"])
rules = [
    (1, "Suspicion ≥ threshold and it can afford a bribe", "Bribe the police", 70, "Suspicion", "Avoids raids."),
    (2, "Cash below salary reserve", "Do nothing else this month (save)", 2, "months of salaries", "Never spends the reserve."),
    (3, "Owns an empty empty space and can afford a business", "Build the best business it can afford", None, "", "Best = highest Net ¥/mo."),
    (4, "…but Trust is below threshold", "Skip gambling dens", 40, "Trust", "Protects itself from a Trust loss."),
    (5, "A free block is affordable", "Buy it and hire guards", None, "", "Order: empty spaces (bonus, then normal, then watched), then Shops, then Village. Anywhere on the map."),
    (6, "Trust ≥ threshold", "Set protection fees to High", 70, "Trust", ""),
    (7, "Trust ≤ threshold", "Set protection fees to Low", 30, "Trust", "Otherwise fees stay Mid."),
]
for k, (p, cond, act, th, unit, note) in enumerate(rules):
    rr = 16 + k
    put(ws, f"B{rr}", p, al=center); put(ws, f"C{rr}", cond, al=wrap); put(ws, f"D{rr}", act, al=wrap)
    put(ws, f"E{rr}", th if th is not None else "-", font=f_in if th is not None else f_base, fmt=NUM,
        fill=fill_in if th is not None else None)
    put(ws, f"F{rr}", unit); put(ws, f"G{rr}", note, font=f_note, al=wrap)
name("RivalBribeHeat", "Rival!$E$16"); name("RivalReserveMonths", "Rival!$E$17")
name("RivalGambleTrust", "Rival!$E$19"); name("RivalHighFeeTrust", "Rival!$E$21"); name("RivalLowFeeTrust", "Rival!$E$22")
put(ws, "C24", "Max actions per month (difficulty knob · 99 = no limit)", font=f_bold); put(ws, "E24", 99, font=f_in, fmt=NUM)
for k, t in enumerate(["What counts as an action: buying a block, building, bribing. Hiring and changing fees are free.",
                       "Can afford a block or building = month-end cash still ≥ the reserve (2 months of salaries) after the move and any hiring.",
                       "Can afford a bribe = month-end cash stays ≥ ¥0 (a bribe protects against a raid)."]):
    ws.cell(36 + k, 3, t).font = f_note
name("RivalActionsPerMonth", "Rival!$E$24")
ws["B27"] = "Stage 2 fight rules (same order, checked after the economy)"; ws["B27"].font = f_h2
hdr(ws, 28, 2, ["Priority", "If…", "Then…", "Threshold", "Unit", "Notes"])
frules = [
    ("F1", "It was attacked in the last month", "Strike back at the attacker's best target", 0.5, "win chance", "Retaliation keeps raiders honest."),
    ("F2", "Your free gang members ≤ threshold", "Build a squad and raid your best business", 1, "free gang members", "Only strikes when you can't help defend."),
    ("F3", "…and its win chance ≥ threshold", "Confirm the raid", 0.6, "win chance", ""),
    ("F4", "Otherwise", "Keep free gang members equal to yours, up to the cap", 5, "gang members", "Mirrors your strength (visible to both)."),
]
for k, (p, cond, act, th, unit, note) in enumerate(frules):
    rr = 29 + k
    put(ws, f"B{rr}", p, al=center); put(ws, f"C{rr}", cond, al=wrap); put(ws, f"D{rr}", act, al=wrap)
    put(ws, f"E{rr}", th, font=f_in, fill=fill_in, fmt=PCT if unit == "win chance" else NUM)
    put(ws, f"F{rr}", unit); put(ws, f"G{rr}", note, font=f_note, al=wrap)
name("RivalRetaliateChance", "Rival!$E$29"); name("RivalStrikeSpare", "Rival!$E$30")
name("RivalStrikeChance", "Rival!$E$31"); name("RivalSpareCap", "Rival!$E$32")
ws["C34"] = "This rule set is the 'Adaptive' style from the Nov 6 simulation, which beat every fixed style. Stage 3 can add personalities."
ws["C34"].font = f_note

# =====================================================================
# 7. BALANCE CHECK
# =====================================================================
ws = wb.create_sheet("Balance Check")
widths(ws, {"A": 3, "B": 24, "C": 12, "D": 12, "E": 12, "F": 12, "G": 12, "H": 12, "I": 12, "J": 12, "K": 12, "L": 12, "M": 12})
ws["B2"] = "Balance Check — is risk paid for by reward?"; ws["B2"].font = f_h1
ws["B3"] = "Payback = build time + months to earn back all cash spent (land + build + hiring), at expected demand."
ws["B3"].font = f_note
ws["B5"] = "Targets"; ws["B5"].font = f_h2
for k, (lab, v, fmt) in enumerate([("Payback min (months)", 3, NUM), ("Payback max (months)", 8, NUM),
                                   ("Max Net Worth gap between strategies", 0.15, PCT)]):
    rr = 6 + k
    put(ws, f"B{rr}", lab); put(ws, f"C{rr}", v, font=f_in, fmt=fmt, fill=fill_in)
name("TargetPayMin", "'Balance Check'!$C$6"); name("TargetPayMax", "'Balance Check'!$C$7"); name("TargetGap", "'Balance Check'!$C$8")

ws["B10"] = "Businesses"; ws["B10"].font = f_h2
cols = ["Business", "Cash outlay ¥", "Net ¥/mo", "Payback (mo)", "In target?", "Bonus space payback", "Watched space payback",
        "Suspicion after cooldown", "Months to raid (alone)", "Trust in 12 mo", "Net per empty space ¥/mo", "Reward rises?"]
hdr(ws, 11, 2, cols)
for k in range(5):
    rr = 12 + k; src = 6 + k
    B_ = lambda col: f"Businesses!${col}${src}"
    put(ws, f"B{rr}", f"={B_('B')}", font=f_link)
    put(ws, f"C{rr}", f"=LandLOT+{B_('E')}+{B_('G')}*RecruitCost", fmt=YEN)
    put(ws, f"D{rr}", f"={B_('R')}", font=f_link, fmt=YEN)
    put(ws, f"E{rr}", f"={B_('F')}+C{rr}/D{rr}", fmt=NUM1)
    put(ws, f"F{rr}", f'=IF(AND(E{rr}>=TargetPayMin,E{rr}<=TargetPayMax),"OK","CHECK")', al=center)
    put(ws, f"G{rr}", f"={B_('F')}+(LandLOT*PrimeLandMult+{B_('E')}+{B_('G')}*RecruitCost)/({B_('P')}*(1+TrafficBonus)-{B_('Q')})", fmt=NUM1)
    put(ws, f"H{rr}", f"={B_('F')}+(LandLOT*PoliceLandMult+{B_('E')}+{B_('G')}*RecruitCost)/D{rr}", fmt=NUM1)
    put(ws, f"I{rr}", f"={B_('I')}-HeatCooldown", fmt='+0;-0;0')
    put(ws, f"J{rr}", f'=IF(I{rr}>0,{B_("F")}+(RaidThreshold-StartHeat)/I{rr},"never")', fmt=NUM1)
    put(ws, f"K{rr}", f"={B_('J')}+{B_('K')}*(12-{B_('F')})", fmt='+0;-0;0')
    put(ws, f"L{rr}", f"=D{rr}", fmt=YEN)
    put(ws, f"M{rr}", "-" if k == 0 else f'=IF(L{rr}>L{rr-1},"✓","CHECK")', al=center)
ws["B17"] = ("Net per empty space matters most: there are only 20 empty spaces for both families, so a high-income business on a scarce empty space is the reward for its risk. "
             "Bonus space = next to station or shrine (+income, pricier). Watched space = next to the police box (cheaper; its extra Suspicion shows below).")
ws["B17"].font = f_note; ws["B17"].alignment = wrap; ws.merge_cells("B17:M17"); ws.row_dimensions[17].height = 28

ws["B19"] = "Suspicion on watched space"; ws["B19"].font = f_h2
hdr(ws, 20, 2, ["Business", "Suspicion /mo normal", "Suspicion /mo watched space", "After cooldown", "Months to raid (alone)"])
for k in range(5):
    rr = 21 + k; src = 6 + k
    put(ws, f"B{rr}", f"=Businesses!$B${src}", font=f_link)
    put(ws, f"C{rr}", f"=Businesses!$I${src}", font=f_link, fmt='+0;-0;0')
    put(ws, f"D{rr}", f"=IF(C{rr}>0,C{rr}*PoliceHeatMult,C{rr})", fmt='+0.0;-0.0;0')
    put(ws, f"E{rr}", f"=D{rr}-HeatCooldown", fmt='+0.0;-0.0;0')
    put(ws, f"F{rr}", f'=IF(E{rr}>0,Businesses!$F${src}+(RaidThreshold-StartHeat)/E{rr},"never")', fmt=NUM1)

ws["B27"] = "Other investments"; ws["B27"].font = f_h2
hdr(ws, 28, 2, ["Investment", "Cash outlay ¥", "Net ¥/mo", "Payback (mo)", "In target?"])
others = [("Village block · Low fee", "='Income'!C13", "='Income'!D13"),
          ("Village block · Mid fee", "='Income'!C14", "='Income'!D14"),
          ("Village block · High fee", "='Income'!C15", "='Income'!D15"),
          ("Shop block", "=LandSHO+GuardSHO*RecruitCost", "=ShopRent-GuardSHO*MemberUpkeep")]
for k, (lab, a, b) in enumerate(others):
    rr = 29 + k
    put(ws, f"B{rr}", lab)
    put(ws, f"C{rr}", a, font=f_link if "Income" in a else f_base, fmt=YEN)
    put(ws, f"D{rr}", b, font=f_link if "Income" in b else f_base, fmt=YEN)
    put(ws, f"E{rr}", f"=C{rr}/D{rr}", fmt=NUM1)
    put(ws, f"F{rr}", f'=IF(AND(E{rr}>=TargetPayMin,E{rr}<=TargetPayMax),"OK",IF(E{rr}>TargetPayMax,"SLOW*","FAST*"))', al=center)
ws["B33"] = "* Low fees pay back slowly on purpose: they buy Trust, which raises ALL income, instead of cash."
ws["B33"].font = f_note


# =====================================================================
# 7b. FIGHTS
# =====================================================================
ws = wb.create_sheet("Fights")
widths(ws, {"A": 3, "B": 30, "C": 13, "D": 13, "E": 13, "F": 13, "G": 13, "H": 13, "I": 13, "J": 13, "K": 13})
ws["B2"] = "Fights — Stage 2 rules and odds"; ws["B2"].font = f_h1
ws["B3"] = "Only free gang members fight. Defense = target's guards + share of the defender's free gang members. All rule values live on Settings › FIGHTS."
ws["B3"].font = f_note

# --- calculator ---
ws["B5"] = "Raid calculator"; ws["B5"].font = f_h2
from openpyxl.worksheet.datavalidation import DataValidation
put(ws, "B6", "Target business (code)"); put(ws, "C6", "bar", font=f_in, fill=fill_in, al=center)
dv = DataValidation(type="list", formula1='"stall,rest,bar,ent,gam"', allow_blank=False); ws.add_data_validation(dv); dv.add("C6")
put(ws, "B7", "Your attackers (free gang members)"); put(ws, "C7", 6, font=f_in, fill=fill_in, fmt=NUM)
put(ws, "B8", "Defender's free gang members"); put(ws, "C8", 2, font=f_in, fill=fill_in, fmt=NUM)
put(ws, "B9", "Extra guards posted on target"); put(ws, "C9", 0, font=f_in, fill=fill_in, fmt=NUM)
calc = [
    ("Target guards (business gang members)", "=INDEX(BizStaff,MATCH(C6,BizCode,0))+C9", NUM),
    ("Defense strength", "=C10+FightResponse*C8", '0.0'),
    ("Effective defense (x home advantage)", "=C11*FightHome", '0.00'),
    ("WIN CHANCE", "=IF(C7<=0,0,C7^FightSharpness/(C7^FightSharpness+C12^FightSharpness))", '0%'),
    ("Prep cost ¥", "=C7*FightPrepCost", YEN),
    ("Expected own injured", "=C13*C7*FightWinInjAtt+(1-C13)*C7*FightLoseInjAtt", '0.0'),
    ("Expected rival injured", "=C13*C11*FightWinInjDef+(1-C13)*C11*FightLoseInjDef", '0.0'),
    ("Cost of own injured (upkeep while out) ¥", "=C15*MemberUpkeep*InjuryMonths", YEN),
    ("Target's monthly income ¥", "=INDEX(BizExpIncome,MATCH(C6,BizCode,0))", YEN),
    ("If you win: cash stolen ¥", "=C18*RaidStealMonths", YEN),
    ("If you win: rival income lost ¥", "=C18*RaidCloseMonths", YEN),
    ("Expected swing in the race ¥", "=C13*(C19+C20)-C14-C17", YEN),
    ("Heat / Trust cost", '="+"&FightHeatAtt&" Heat, -"&FightTrustAtt&" Trust"', None),
]
for k, (lab, f, fmt) in enumerate(calc):
    rr = 10 + k
    put(ws, f"B{rr}", lab, font=f_bold if lab in ("WIN CHANCE", "Expected swing in the race ¥") else f_base)
    put(ws, f"C{rr}", f, fmt=fmt, font=f_bold if lab in ("WIN CHANCE", "Expected swing in the race ¥") else f_base)
ws["D13"] = '=IF(C13>=0.6,"Good odds",IF(C13>=0.4,"Coin flip","Bad odds"))'; ws["D13"].font = f_bold
ws["D21"] = "(stolen + rival's lost income) x win chance − prep − your injury upkeep. 'Race' = your Net Worth vs theirs."
ws["D21"].font = f_note

# --- odds grid ---
g0 = 25
ws.cell(g0, 2, "Win chance grid: attackers vs defense strength").font = f_h2
ws.cell(g0 + 1, 2, "Defense strength = target guards + 75% of defender's free gang members (before home advantage).").font = f_note
put(ws, f"B{g0+2}", "Attackers ↓ / Defense →", font=f_bold)
defs = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6]
for j, d in enumerate(defs):
    put(ws, f"{L(3+j)}{g0+2}", d, font=f_in, fmt='0.0', al=center)
for i in range(1, 11):
    rr = g0 + 2 + i
    put(ws, f"B{rr}", i, font=f_in, fmt=NUM, al=center)
    for j in range(len(defs)):
        col = L(3 + j)
        put(ws, f"{col}{rr}", f"=$B{rr}^FightSharpness/($B{rr}^FightSharpness+({col}${g0+2}*FightHome)^FightSharpness)", fmt='0%', al=center)
from openpyxl.formatting.rule import ColorScaleRule
ws.conditional_formatting.add(f"C{g0+3}:{L(2+len(defs))}{g0+12}",
    ColorScaleRule(start_type="num", start_value=0, start_color="F2C4C4", mid_type="num", mid_value=0.5, mid_color="FFFFFF",
                   end_type="num", end_value=1, end_color="B9D9C3"))

# --- raid value per business ---
v0 = g0 + 15
ws.cell(v0, 2, "Raid value per business (defender has 2 free gang members, no extra guards)").font = f_h2
hdr(ws, v0 + 1, 2, ["Business", "Guards", "Defense", "Attackers for 60%", "Win chance with 4", "Win chance with 6",
                    "Stolen if win ¥", "Rival loses ¥", "Swing with 6 ¥"])
put(ws, f"K{v0+1}", "Assumed defender free", font=f_bold); put(ws, f"K{v0+2}", 2, font=f_in, fill=fill_in, fmt=NUM)
for k in range(5):
    rr = v0 + 2 + k; src = 6 + k
    put(ws, f"B{rr}", f"=Businesses!$B${src}", font=f_link)
    put(ws, f"C{rr}", f"=Businesses!$G${src}", font=f_link, fmt=NUM)
    put(ws, f"D{rr}", f"=C{rr}+FightResponse*$K${v0+2}", fmt='0.0')
    put(ws, f"E{rr}", f"=ROUNDUP(D{rr}*FightHome*(0.6/0.4)^(1/FightSharpness),0)", fmt=NUM)
    put(ws, f"F{rr}", f"=16/(16+(D{rr}*FightHome)^FightSharpness)" if False else f"=4^FightSharpness/(4^FightSharpness+(D{rr}*FightHome)^FightSharpness)", fmt='0%')
    put(ws, f"G{rr}", f"=6^FightSharpness/(6^FightSharpness+(D{rr}*FightHome)^FightSharpness)", fmt='0%')
    put(ws, f"H{rr}", f"=Businesses!$P${src}*RaidStealMonths", fmt=YEN)
    put(ws, f"I{rr}", f"=Businesses!$P${src}*RaidCloseMonths", fmt=YEN)
    put(ws, f"J{rr}", f"=G{rr}*(H{rr}+I{rr})-6*FightPrepCost-(G{rr}*6*FightWinInjAtt+(1-G{rr})*6*FightLoseInjAtt)*MemberUpkeep*InjuryMonths", fmt=YEN)
ws.cell(v0 + 8, 2, "Big businesses have more guards, so they need bigger squads, but a successful raid on one swings the race far more. Raiding a stall is never worth it.").font = f_note

# --- simulation results (static) ---
s0 = v0 + 11
ws.cell(s0, 2, "Simulation results (Nov 6, 2026 · ~25,000 bot games · static values, not formulas)").font = f_h2
ws.cell(s0 + 1, 2, "Source: fight_sim.py run in this session. Bots play the economy worse than a good human, so read these as which style beats which.").font = f_note
hdr(ws, s0 + 2, 2, ["Matchup (row beats column)", "Raid", "Takeover", "Meaning"])
rows = [("Raider vs Peaceful", 0.70, 0.84, "An undefended family is free money."),
        ("Guarded vs Raider", 0.94, 0.94, "Free gang members + striking back makes raids fail."),
        ("Peaceful vs Guarded", 1.00, 1.00, "Free gang members cost salaries; if nobody attacks, they're wasted."),
        ("Adaptive vs Peaceful", 0.72, 0.85, "Adaptive reads the rival's visible strength each month…"),
        ("Adaptive vs Guarded", 0.63, 0.64, "…matches their free gang members…"),
        ("Adaptive vs Raider", 0.73, 0.74, "…and strikes only when they can't respond."),
        ("Before defense rules: hoarder (7 fighters) average", 0.82, 0.86, "Why defense help (75% of free gang members) and home advantage were added.")]
for k, (lab, a, b, mean) in enumerate(rows):
    rr = s0 + 3 + k
    put(ws, f"B{rr}", lab); put(ws, f"C{rr}", a, font=f_in, fmt='0%'); put(ws, f"D{rr}", b, font=f_in, fmt='0%')
    put(ws, f"E{rr}", mean, font=f_note); ws.merge_cells(f"E{rr}:K{rr}")
ws.cell(s0 + 11, 2, "Average fights per game: ~1–2. Fights stay rare, so each one matters.").font = f_note


# =====================================================================
# 7c. DEMAND TEST (static results)
# =====================================================================
ws = wb.create_sheet("Demand Test")
widths(ws, {"A": 3, "B": 30, "C": 13, "D": 10, "E": 13, "F": 10, "G": 14, "H": 14, "I": 14})
ws["B2"] = "Demand Test — what a random town roll does"; ws["B2"].font = f_h1
ws["B3"] = "Source: demand_sim.py run Nov 7, 2026 · 20,000 games per model · Honest and Greedy plans from the sims · static values, not formulas."
ws["B3"].font = f_note
ws["B5"] = "Swing by business type (the town rolls once; each type swings by its own amount)"; ws["B5"].font = f_h2
hdr(ws, 6, 2, ["Business", "Slow x", "Busy x", "Slow ¥/mo", "Busy ¥/mo"])
for k in range(5):
    rr = 7 + k; src = 6 + k
    put(ws, f"B{rr}", f"=Businesses!$B${src}", font=f_link)
    put(ws, f"C{rr}", f"=Businesses!$L${src}", font=f_link, fmt=MULT); put(ws, f"D{rr}", f"=Businesses!$M${src}", font=f_link, fmt=MULT)
    put(ws, f"E{rr}", f"=Businesses!$H${src}*C{rr}", fmt=YEN); put(ws, f"F{rr}", f"=Businesses!$H${src}*D{rr}", fmt=YEN)
ws["B14"] = "Fixed plans, random rolls (both families share the same rolls except 'per business')"; ws["B14"].font = f_h2
hdr(ws, 15, 2, ["Demand model", "Honest NW ¥", "± ¥", "Greedy NW ¥", "± ¥", "Honest wins", "Honest below ¥0", "Greedy below ¥0"])
rows = [("Expected (no randomness)", 93627, 0, 79735, 0, 1.00, 0.00, 0.00),
        ("Each business rolls alone", 93588, 4098, 79743, 5103, 0.98, 0.56, 0.11),
        ("Each business type rolls", 93603, 5232, 79694, 6146, 0.96, 0.55, 0.21),
        ("ONE TOWN ROLL · separate swings (chosen)", 93627, 7034, 79755, 7812, 1.00, 0.63, 0.26),
        ("One town roll · same swing for all", 92638, 4659, 78532, 4029, 1.00, 0.68, 0.12)]
for k, r in enumerate(rows):
    rr = 16 + k
    bold = f_bold if "chosen" in r[0] else f_base
    put(ws, f"B{rr}", r[0], font=bold)
    for j, v in enumerate(r[1:]):
        col = "CDEFGHI"[j]
        put(ws, f"{col}{rr}", v, font=f_in, fmt=YEN if j < 4 else '0%')
ws["B22"] = "'Below ¥0' = the fixed plan would go bankrupt at least once. These plans were tuned on averages and spend almost all cash, so they are fragile on purpose."
ws["B22"].font = f_note
ws["B24"] = "Findings"; ws["B24"].font = f_h2
for k, t in enumerate([
    "1. Shared rolls mostly cancel out between the families: the better strategy still wins.",
    "2. The town roll makes years swing more (±¥7k). One Slow month costs ~¥4k; one Busy month adds ~¥5k.",
    "3. Spending everything is now risky. A player who sees the roll first and delays spending in Slow months cut greedy bankruptcies from 26% to ~3%.",
    "4. Watch in playtests: a gambling-heavy plan became a high-risk bet (bankrupt in ~37% of searched games, but usually ahead when it survives).",
    "   Lever if it's too strong or too swingy: gambling den swing ×0.50–1.60 → ×0.60–1.50 (Businesses tab, columns L–M)."]):
    ws.cell(25 + k, 2, t).font = f_base

# =====================================================================
# 8. SIM SHEETS
# =====================================================================
BIZ_COLS = ["E", "F", "G", "H", "I"]  # plan input columns for stall..gam

def sim_sheet(title, label, desc, plan):
    ws = wb.create_sheet(title)
    ws["A1"] = f"12-Month Sim — {label}"; ws["A1"].font = f_h1
    ws["A2"] = desc; ws["A2"].font = f_note
    # group header row 4
    groups = [("A", "A", "Month"), ("B", "K", "PLAN (edit) — actions at start of month"), ("L", "Z", "HOLDINGS"),
              ("AA", "AB", "MEMBERS"), ("AC", "AG", "SPENDING"), ("AH", "AN", "INCOME & SALARIES"),
              ("AO", "AR", "WEALTH"), ("AS", "AU", "METERS & FLAGS")]
    from openpyxl.utils import column_index_from_string as CI
    for a, b, t in groups:
        ws.merge_cells(f"{a}4:{b}4")
        c = ws[f"{a}4"]; c.value = t; c.font = f_hdr; c.fill = PatternFill("solid", fgColor="8B1E1E"); c.alignment = center
    heads = ["Month", "Buy village block", "Buy shop block", "Buy empty space", "Build stall", "Build restaurant", "Build bar",
             "Build entertain.", "Build gambling", "Fee level (L/M/H)", "Bribe (0/1)",
             "Villages owned", "Shops owned", "Empty spaces owned",
             "Stalls built", "Restaurants built", "Bars built", "Entertain. built", "Gambling built",
             "Stalls open", "Restaurants open", "Bars open", "Entertain. open", "Gambling open",
             "Businesses (total)", "Gang members needed",
             "Hired this month", "Gang members",
             "Land ¥", "Build ¥", "Hiring ¥", "Bribes so far", "Bribe ¥",
             "Household factor (off = 1)", "Trust multiplier", "Fee income ¥", "Rent income ¥", "Business income ¥", "Total income ¥", "Salaries ¥",
             "Cash ¥", "Land value ¥", "Business value ¥", "NET WORTH ¥",
             "Suspicion", "Trust", "Flags"]
    hdr(ws, 5, 1, heads)
    ws.row_dimensions[5].height = 42
    # helper parameter block (rows 21-28), aligned with plan columns E..I
    hp = 21
    ws.cell(hp, 1, "Business parameters (linked from Businesses tab, aligned with plan columns E–I)").font = f_bold
    params = [("Build cost ¥", "E", YEN), ("Build time (mo)", "F", NUM), ("Gang members", "G", NUM),
              ("Expected income ¥", "P", YEN), ("Suspicion /mo", "I", NUM), ("Trust on build", "J", NUM), ("Trust /mo", "K", NUM)]
    prow = {}
    for k, (lab, col, fmt) in enumerate(params):
        rr = hp + 1 + k; prow[lab] = rr
        ws.cell(rr, 4, lab).font = f_base
        for j, pc in enumerate(BIZ_COLS):
            put(ws, f"{pc}{rr}", f"=Businesses!${col}${6+j}", font=f_link, fmt=fmt)
    ws.cell(hp + 1, 1, "").font = f_base
    for j, pc in enumerate(BIZ_COLS):
        put(ws, f"{pc}{hp}", f"=Businesses!$C${6+j}", font=f_link, al=center)
    R_COST, R_TIME, R_MEM, R_INC, R_HEAT, R_TB, R_TM = [prow[p[0]] for p in params]

    # start row 6 (month 0)
    s = 6
    put(ws, f"A{s}", 0, fmt="0", font=f_bold)
    for col in "BCDEFGHIJK": put(ws, f"{col}{s}", "start", font=f_note, al=center)
    put(ws, f"L{s}", "=StartResidential", font=f_link, fmt=NUM)
    for col in ["M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y"]:
        put(ws, f"{col}{s}", 0, fmt=NUM)
    put(ws, f"Z{s}", "=HQGuards+L6*GuardR", fmt=NUM)
    put(ws, f"AA{s}", 0, fmt=NUM); put(ws, f"AB{s}", "=StartMembers", font=f_link, fmt=NUM)
    for col in ["AC", "AD", "AE", "AG"]: put(ws, f"{col}{s}", 0, fmt=YEN)
    put(ws, f"AF{s}", 0, fmt=NUM); put(ws, f"AH{s}", 1, fmt='0.00')
    for col in ["AI", "AJ", "AK", "AL", "AM", "AN"]: put(ws, f"{col}{s}", "-", al=center)
    put(ws, f"AO{s}", "=StartCash", font=f_link, fmt=YEN)
    put(ws, f"AP{s}", "=HQValue+StartResidential*LandR", fmt=YEN)
    put(ws, f"AQ{s}", 0, fmt=YEN)
    put(ws, f"AR{s}", f"=AO{s}+AP{s}+AQ{s}", fmt=YEN, font=f_bold)
    put(ws, f"AS{s}", "=StartHeat", font=f_link, fmt=NUM)
    put(ws, f"AT{s}", "=StartTrust", font=f_link, fmt=NUM)
    put(ws, f"AU{s}", "", )
    first, lastr = 7, 18
    for m in range(1, 13):
        r = 6 + m; p = r - 1
        a = plan.get(m, {})
        put(ws, f"A{r}", m, fmt=NUM, font=f_bold)
        for col, key in zip("BCDEFGHI", ["R", "SHO", "LOT", "stall", "rest", "bar", "ent", "gam"]):
            put(ws, f"{col}{r}", a.get(key, 0), font=f_in, fill=fill_in, fmt='0;-0;""', al=center)
        put(ws, f"J{r}", a.get("fee", "M"), font=f_in, fill=fill_in, al=center)
        put(ws, f"K{r}", a.get("bribe", 0), font=f_in, fill=fill_in, fmt='0;-0;""', al=center)
        put(ws, f"L{r}", f"=L{p}+B{r}", fmt=NUM)
        put(ws, f"M{r}", f"=M{p}+C{r}", fmt=NUM)
        put(ws, f"N{r}", f"=N{p}+D{r}", fmt=NUM)
        for j, (bc, oc) in enumerate(zip(["O", "P", "Q", "R", "S"], ["T", "U", "V", "W", "X"])):
            pc = BIZ_COLS[j]
            put(ws, f"{bc}{r}", f"={bc}{p}+{pc}{r}", fmt=NUM)
            put(ws, f"{oc}{r}", f'=SUMIF($A${first}:$A${lastr},"<="&($A{r}-{pc}${R_TIME}),{pc}${first}:{pc}${lastr})', fmt=NUM)
        put(ws, f"Y{r}", f"=SUM(O{r}:S{r})", fmt=NUM)
        put(ws, f"Z{r}", f"=HQGuards+L{r}*GuardR+M{r}*GuardSHO+MAX(0,N{r}-Y{r})*GuardLOT+SUMPRODUCT(O{r}:S{r},$E${R_MEM}:$I${R_MEM})", fmt=NUM)
        put(ws, f"AA{r}", f"=MAX(0,Z{r}-AB{p})", fmt=NUM)
        put(ws, f"AB{r}", f"=AB{p}+AA{r}", fmt=NUM)
        put(ws, f"AC{r}", f"=B{r}*LandR+C{r}*LandSHO+D{r}*LandLOT", fmt=YEN)
        put(ws, f"AD{r}", f"=SUMPRODUCT(E{r}:I{r},$E${R_COST}:$I${R_COST})", fmt=YEN)
        put(ws, f"AE{r}", f"=AA{r}*RecruitCost", fmt=YEN)
        put(ws, f"AF{r}", f"=AF{p}+K{r}", fmt=NUM)
        put(ws, f"AG{r}", f"=K{r}*BribeBase*(1+BribeEscalation)^AF{p}", fmt=YEN)
        put(ws, f"AH{r}", f"=AH{p}*(1+INDEX(FeeGrowth,MATCH(J{r},FeeCodes,0)))", fmt='0.00')
        put(ws, f"AI{r}", f"=1+(AT{p}-50)/50*TrustEffect", fmt=MULT)
        put(ws, f"AJ{r}", f"=L{r}*INDEX(FeeAmt,MATCH(J{r},FeeCodes,0))*AH{r}*AI{r}", fmt=YEN)
        put(ws, f"AK{r}", f"=M{r}*ShopRent*IF(AS{p}>UnsafeHeat,UnsafeRentMult,1)*AI{r}", fmt=YEN)
        put(ws, f"AL{r}", f"=SUMPRODUCT(T{r}:X{r},$E${R_INC}:$I${R_INC})*AI{r}", fmt=YEN)
        put(ws, f"AM{r}", f"=AJ{r}+AK{r}+AL{r}", fmt=YEN)
        put(ws, f"AN{r}", f"=AB{r}*MemberUpkeep", fmt=YEN)
        put(ws, f"AO{r}", f"=AO{p}-AC{r}-AD{r}-AE{r}-AG{r}+AM{r}-AN{r}", fmt=YEN, font=f_bold)
        put(ws, f"AP{r}", f"=AP{p}*(1+LandGrowth)+AC{r}", fmt=YEN)
        put(ws, f"AQ{r}", f"=AQ{p}+AD{r}*BizValueShare", fmt=YEN)
        put(ws, f"AR{r}", f"=AO{r}+AP{r}+AQ{r}", fmt=YEN, font=f_bold)
        put(ws, f"AS{r}", f"=MIN(RaidThreshold,MAX(0,AS{p}+SUMPRODUCT(T{r}:X{r},$E${R_HEAT}:$I${R_HEAT})-HeatCooldown-K{r}*BribeHeatDrop))", fmt=NUM)
        put(ws, f"AT{r}", f"=MIN(100,MAX(0,AT{p}+SUMPRODUCT(E{r}:I{r},$E${R_TB}:$I${R_TB})+SUMPRODUCT(T{r}:X{r},$E${R_TM}:$I${R_TM})+L{r}*INDEX(FeeTrust,MATCH(J{r},FeeCodes,0))))", fmt=NUM)
        put(ws, f"AU{r}", (f'=TRIM(IF(AO{r}<0,"BANKRUPT ","")&IF(AS{r}>=RaidThreshold,"RAID ","")&IF(AT{r}<=TrustLoss,"TRUST-LOST ","")'
                           f'&IF(Y{r}>N{r},"NOT-ENOUGH-LOTS ","")&IF(K{r}>BribeMaxPerMonth,"TOO-MANY-BRIBES ","")'
                           f'&IF(OR(L{r}>StartResidential+LimitR,M{r}>LimitSHO,N{r}>LimitLOT),"OVER-HALF-MAP",""))'),
            font=Font(name=F, size=10, bold=True, color="C00000"))
    # Year-end summary
    ws["A20"] = "Flags check: a clean plan shows no red flags in column AU."; ws["A20"].font = f_note
    # widths
    ws.column_dimensions["A"].width = 8
    for c in range(2, 12): ws.column_dimensions[L(c)].width = 9
    for c in range(12, 48): ws.column_dimensions[L(c)].width = 11
    ws.column_dimensions["D"].width = 16
    ws.column_dimensions["AU"].width = 30
    ws.freeze_panes = "B6"
    return ws

HONEST = {1: dict(LOT=1, ent=1, fee="L"), 2: dict(fee="L"), 3: dict(LOT=1, stall=1, fee="L"),
          4: dict(LOT=1, bar=1, fee="L"), 5: dict(R=1, LOT=1, rest=1, fee="L"), 6: dict(LOT=1, stall=1, fee="L"),
          7: dict(LOT=1, ent=1, fee="L"), 8: dict(LOT=1, rest=1, fee="L"), 9: dict(LOT=1, bar=1, fee="L"),
          10: dict(fee="L"), 11: dict(R=1, LOT=1, bar=1, fee="L"), 12: dict(fee="L")}
GREEDY = {1: dict(R=1, LOT=1, bar=1, fee="M"), 2: dict(LOT=1, bar=1, fee="H"), 3: dict(LOT=1, rest=1, fee="H"),
          4: dict(LOT=1, rest=1, fee="H"), 5: dict(fee="H"), 6: dict(fee="H"), 7: dict(LOT=1, gam=1, fee="M"),
          8: dict(LOT=1, bar=1, fee="H"), 9: dict(fee="H", bribe=1), 10: dict(LOT=1, gam=1, fee="H"),
          11: dict(LOT=1, ent=1, fee="H"), 12: dict(fee="H", bribe=1)}
sim_sheet("Sim - Honest", "Honest family",
          "Low fees all year, never gambles, never bribes. Best plan found by a 40,000-plan search (v1.6 rules).", HONEST)
sim_sheet("Sim - Greedy", "Greedy family",
          "High fees most months and at least 2 gambling dens. Best plan found by a 150,000-plan search (v1.6 rules).", GREEDY)

# =====================================================================
# 9. SIM SUMMARY
# =====================================================================
ws = wb.create_sheet("Sim Summary")
widths(ws, {"A": 3, "B": 26, "C": 14, "D": 14, "E": 14, "F": 14, "G": 14, "H": 14, "I": 14, "J": 14, "K": 14})
ws["B2"] = "Sim Summary — Honest vs Greedy"; ws["B2"].font = f_h1
ws["B3"] = "Target: both styles viable, final Net Worth within the gap set on Balance Check, and no flags."; ws["B3"].font = f_note
hdr(ws, 5, 2, ["Result (month 12)", "Honest", "Greedy", "Check"])
res = [("Net Worth ¥", "AR18", YEN), ("Cash ¥", "AO18", YEN), ("Monthly income ¥", "AM18", YEN),
       ("Trust", "AT18", NUM), ("Suspicion", "AS18", NUM), ("Gang members", "AB18", NUM), ("Businesses", "Y18", NUM),
       ("Bribes used", "AF18", NUM), ("Lowest cash during year ¥", "MIN", YEN), ("Months with flags", "FLAGS", NUM)]
for k, (lab, ref, fmt) in enumerate(res):
    rr = 6 + k
    put(ws, f"B{rr}", lab)
    for col, sh in [("C", "'Sim - Honest'"), ("D", "'Sim - Greedy'")]:
        if ref == "MIN": f = f"=MIN({sh}!AO7:AO18)"
        elif ref == "FLAGS": f = f'=SUMPRODUCT(--(LEN({sh}!AU7:AU18)>0))'
        else: f = f"={sh}!{ref}"
        put(ws, f"{col}{rr}", f, font=f_link if ref not in ("MIN", "FLAGS") else f_base, fmt=fmt)
rr = 6 + len(res)
put(ws, f"B{rr}", "Net Worth gap", font=f_bold)
put(ws, f"C{rr}", "=ABS(C6-D6)/MAX(C6,D6)", fmt=PCT, font=f_bold)
put(ws, f"E{rr}", f'=IF(C{rr}<=TargetGap,"✓ Balanced","CHECK")', font=f_bold)
put(ws, "E6", '=IF(C6>D6,"Honest leads","Greedy leads")')
put(ws, "E14", '=IF(MIN(C14:D14)>=0,"✓ No bankruptcy","CHECK")')
put(ws, "E15", '=IF(SUM(C15:D15)=0,"✓ Clean","CHECK")')

# monthly table for charts
t0 = 19
ws.cell(t0 - 1, 2, "Month by month").font = f_h2
hdr(ws, t0, 2, ["Month", "NW Honest ¥", "NW Greedy ¥", "Cash Honest ¥", "Cash Greedy ¥", "Trust Honest", "Trust Greedy", "Suspicion Honest", "Suspicion Greedy"])
for m in range(0, 13):
    rr = t0 + 1 + m; sr = 6 + m
    put(ws, f"B{rr}", m, fmt="0")
    for col, sh, c in [("C", "Honest", "AR"), ("D", "Greedy", "AR"), ("E", "Honest", "AO"), ("F", "Greedy", "AO"),
                       ("G", "Honest", "AT"), ("H", "Greedy", "AT"), ("I", "Honest", "AS"), ("J", "Greedy", "AS")]:
        put(ws, f"{col}{rr}", f"='Sim - {sh}'!{c}{sr}", font=f_link, fmt=YEN if col in "CDEF" else NUM)

def chart(title, ytitle, cols, anchor, ymax=None):
    ch = LineChart(); ch.title = title; ch.y_axis.title = ytitle; ch.x_axis.title = "Month"
    ch.height, ch.width = 7.5, 15
    for c in cols:
        ci = ord(c) - 64
        ch.add_data(Reference(ws, min_col=ci, min_row=t0, max_row=t0 + 13), titles_from_data=True)
    ch.set_categories(Reference(ws, min_col=2, min_row=t0 + 1, max_row=t0 + 13))
    colors = ["2E6B4F", "8B1E1E", "7FB89A", "D98A8A"]
    for s, col in zip(ch.series, colors):
        s.graphicalProperties.line.solidFill = col; s.graphicalProperties.line.width = 28000; s.smooth = False
    if ymax: ch.y_axis.scaling.max = ymax; ch.y_axis.scaling.min = 0
    ch.y_axis.delete = False; ch.x_axis.delete = False
    ws.add_chart(ch, anchor)
chart("Net Worth over the year", "¥", ["C", "D"], "L4")
chart("Trust & Suspicion", "0–100", ["G", "H", "I", "J"], "L21", ymax=100)

wb.move_sheet("Sim Summary", offset=-0)
wb.save(OUT)
print("saved", OUT)
