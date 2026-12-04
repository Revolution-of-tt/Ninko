"""Numbers sheet v13 = v12 + Stage 2 fights (Raid v1), decided Nov 10 (Rule Decisions v2, Sim Report v11/v11.1):
- Defense = staff/guards + 1.5 x the defender's free gang members (was 0.75).
- No injuries: gang members hurt in a fight are lost for good (free first, then the target's staff/guards).
- Rising Suspicion: attacker +20 for its first fight, +10 more for each fight it started before.
- Village raid -10 Trust extra, target next to a Village -2 Trust extra. Village and Shops blocks can be raided.
- Loot = the target's line from this month's payday (defender's cash not touched). Closed for the next 2 paydays.
- Rival fight rules: strike back >= 50%; raid when you have <= 1 free, >= 60%, target worth >= 8,000, gain >= 1.5x cost;
  war chest = your lowest free count over the last 2 months, up to 5, never below 1 from month 3; never raids Villages/Shops.
Stage 1 economy numbers unchanged. Loads v12 (formulas kept). Usage:
    python3 build_numbers_sheet_v13.py [v12.xlsx] [v13.xlsx]
"""
import sys
from copy import copy
from openpyxl import load_workbook
from openpyxl.workbook.defined_name import DefinedName
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v12_2026-11-09.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v13_2026-11-10.xlsx"
wb = load_workbook(SRC)


def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


# ---------------------------------------------------------------- Settings › FIGHTS (existing rows 54–70)
st = wb["Settings"]
st["B54"] = "FIGHTS (Stage 2 · v13, decided Nov 10: Rule Decisions v2)"
st["E55"] = "Defense is multiplied by this in the win-chance formula."
st["B57"] = "Defense per free gang member of the defender"
st["C57"] = 1.5
st["D57"] = "x"
st["E57"] = ("v13 (was 0.75): Defense = target's staff/guards + this x the defender's free gang members. Free gang members rush to help, "
             "so they count more than staff; this makes a small war chest a real deterrent (1 free member = +1.5 Defense for ¥100 a month).")
st["C57"].number_format = "0.00"
st["E58"] = "Paid when ordering; refunded if the fight is cancelled (target no longer valid when it resolves)."
st["B59"] = "Suspicion for the attacker (first fight)"
st["E59"] = "Rising: +10 more for each fight this family started before (see V13 FIGHTS › Suspicion step). No ×1.5 on watched spaces."
st["E60"] = "Added to the defender's Suspicion at month end."
st["E61"] = "Extra on top: Village raid and target next to a Village (see V13 FIGHTS)."
for r, lbl in ((62, "Lost if attacker wins: attacker"), (63, "Lost if attacker wins: defender"),
               (64, "Lost if attacker loses: attacker"), (65, "Lost if attacker loses: defender")):
    st[f"B{r}"] = lbl
    st[f"E{r}"] = "Lost for good (no injuries). Round to nearest. Defenders = target's staff/guards + free gang members; free ones are lost first."
st["B66"] = "Injury length (not used)"
st["C66"] = 0
st["E66"] = "v13: no injuries. Gang members hurt in a fight are lost for good; their salary stops from next month."
st["B67"] = "Raid: target closed"
st["D67"] = "paydays"
st["E67"] = "Closed for the next N paydays, reopens at the start of month N+3. No income, Suspicion, monthly Trust or block effect while closed."
st["B68"] = "Raid: loot"
st["D68"] = "x this month's payday line"
st["E68"] = "The attacker gets the target's line from this month's payday (business income, Village fee or Shops rent). The defender's cash is not touched."

rows = [
    ("V13 FIGHTS (decided Nov 10: Rule Decisions v2 · Sim Report v11 / v11.1)", None, None, None, None, None),
    ("Fights on", "Yes", None, "Stage 2. The Stage 1 game ignores the fights section.", "FightsEnabled", None),
    ("Suspicion step per earlier fight", 10, "points", "Rising Suspicion (chosen instead of a cooldown): attacker +20, +30, +40… for its 1st, 2nd, 3rd fight (won or lost; cancelled fights don't count).", "FightHeatAttStep", "0"),
    ("Village and Shops can be raided", "Yes", None, "Open businesses, guarded Village blocks and guarded Shops blocks. Not HQ, Empty spaces, closed or unstaffed blocks.", "FightTownTargets", None),
    ("Village raid: extra Trust lost", 10, "points", "\"The town remembers\": on top of the normal Trust cost. Sims: Village raids are almost never worth it (intended).", "FightVillageRaidTrust", "0"),
    ("Shops raid: extra Trust lost", 0, "points", None, "FightShopsRaidTrust", "0"),
    ("Target next to a Village: extra Trust", 2, "points", "When a business or Shops target shares a side with any Village block.", "FightNearVillageTrust", "0"),
]
for i, (label, value, unit, note, nm, fmt) in enumerate(rows):
    r = 90 + i
    st.cell(r, 2, label); style_like(st, "B72" if value is None else "B74", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C74" if not isinstance(value, str) else "C73", f"C{r}")
        if fmt:
            st[f"C{r}"].number_format = fmt
        if unit:
            st.cell(r, 4, unit); style_like(st, "D74", f"D{r}")
        if note:
            st.cell(r, 5, note); style_like(st, "E74", f"E{r}")
        name(nm, f"Settings!$C${r}")

# ---------------------------------------------------------------- Rival › Stage 2 fight rules
rv = wb["Rival"]
rv["B27"] = "Stage 2 fight rules v13 (checked before the economy; more numbers in rows 48–55)"
for r, (p, cond, then, thr, unit) in enumerate([
    ("F1", "It was attacked last month", "Strike back at your best target if it can reach the win chance", 0.5, "win chance"),
    ("F2", "Your free gang members ≤ threshold", "Raid your best target (worth ≥ ¥8,000, gain ≥ 1.5× cost)", 1, "free gang members"),
    ("F3", "…and it can reach a win chance ≥ threshold", "Confirm the raid (hiring fighters if its reserve holds)", 0.6, "win chance"),
    ("F4", "Otherwise", "War chest: your lowest free count over the last 2 months, up to the cap, never below 1 from month 3", 5, "gang members"),
], start=29):
    for c, v in zip(range(2, 7), (p, cond, then, thr, unit)):
        rv.cell(r, c, v)
rv["C34"] = ("v13 (Nov 10): tuned in Sim Report v11. The rival never raids Villages or Shops, keeps Trust ≥ 40, and doesn't attack if its Suspicion "
             "(incl. the rising step) would be above 70. It may dismiss free gang members above its war chest (new in Stage 2).")
rv["C38"] = ("Can afford a bribe = cash in hand covers it (a bribe protects against a raid). Stage 1: the rival never dismisses gang members; "
             "Stage 2: it dismisses free gang members above its war chest.")
rv["C47"] = "Stage 2 fight numbers (v13)"; style_like(rv, "C40", "C47")
fight_rows = [
    ("Raid: target worth at least", 8000, "¥ gap swing", "RivalRaidMinSwing", "#,##0"),
    ("Raid: expected gain at least", 1.5, "× cost", "RivalRaidMinEdge", "0.0"),
    ("War chest: minimum from month 3", 1, "gang members", "RivalChestMin", "0"),
    ("War chest: matches your lowest free count over", 2, "months", "RivalChestLookback", "0"),
    ("Never raids with Trust below", 40, "Trust", "RivalFightTrustFloor", "0"),
    ("Never raids with Suspicion above", 70, "Suspicion", "RivalFightMaxSuspicion", "0"),
    ("Raids Villages or Shops", "No", None, "RivalRaidsTown", None),
    ("Dismisses free gang members above its war chest", "Yes", None, "RivalDismissAboveChest", None),
]
for i, (label, value, unit, nm, fmt) in enumerate(fight_rows):
    r = 48 + i
    rv.cell(r, 3, label); style_like(rv, "C41", f"C{r}")
    rv.cell(r, 5, value); style_like(rv, "E41", f"E{r}")
    if fmt:
        rv[f"E{r}"].number_format = fmt
    if unit:
        rv.cell(r, 6, unit); style_like(rv, "F41", f"F{r}")
    name(nm, f"Rival!$E${r}")

# ---------------------------------------------------------------- Fights tab
fg = wb["Fights"]
fg["B3"] = ("Only free gang members fight. Defense = target's staff/guards + 1.5 x the defender's free gang members. Losses are permanent "
            "(free gang members first). A won raid closes the target for 2 paydays and loots this month's payday line. "
            "Attacker Suspicion rises with every fight it starts (+20, +30, +40…). All rule values live on Settings › FIGHTS and V13 FIGHTS.")
fg["B15"] = "Expected own lost (for good)"
fg["B16"] = "Expected rival lost (for good)"
fg["B17"] = "Cost of replacing own lost (recruit) ¥"
fg["C17"] = "=C15*RecruitCost"
fg["B19"] = "If you win: loot ¥ (this month's line, Normal demand)"
fg["B20"] = "If you win: rival income lost while closed ¥"
fg["D21"] = "(loot + rival's lost income) x win chance − prep − replacing your lost men. 'Race' = your Net Worth vs theirs."
fg["B22"] = "Suspicion / Trust cost"
fg["C22"] = '="+"&FightHeatAtt&" Suspicion (+"&FightHeatAttStep&" more per earlier fight), −"&FightTrustAtt&" Trust"'
fg["B26"] = "Defense strength = target staff/guards + 1.5 × the defender's free gang members (before home advantage)."
fg["B40"] = "Raid value per business (defender has the free gang members in K42)"
fg["K42"] = 1
for r in range(42, 47):
    fg[f"J{r}"] = f"=G{r}*(H{r}+I{r})-6*FightPrepCost-(G{r}*6*FightWinInjAtt+(1-G{r})*6*FightLoseInjAtt)*RecruitCost"
fg["B48"] = ("Big businesses have more staff, so they need bigger squads, but a won raid on one swings the race far more. "
             "The sims: almost all raids hit entertainment venues and gambling dens; stalls, restaurants and Villages are never worth it.")
res = [
    ("Simulation results (Nov 10, 2026 · v11_sim engine copy · varied habits · static values, not formulas)", None, None, None),
    ("Source: Sim Report v11 / v11.1. Player styles vs the v13 rival, 1,000 games each (mirror: 2,000).", None, None, None),
    ("Player style", "Player wins", "Fights / game", "Meaning"),
    ("Mirror (rival vs rival)", 0.505, 3.0, "First mover 50.5%: head start ¥11,150 still fair."),
    ("Peaceful (0 free)", 0.437, 2.0, "No free gang members invites raids."),
    ("Guarded (2 free)", 0.469, 0.0, "A small war chest deters raids completely."),
    ("Raider (0 free)", 0.373, 4.9, "Raiding without defending loses: you get hit back, and the police notice."),
    ("Raider + 2 free", 0.444, 2.3, "Raids pay only if you also defend."),
    ("Adaptive", 0.519, 3.0, "Reading the rival's visible strength is best, by a small margin."),
    ("Bait: hold 5 free", 0.393, 0.0, "The 'hire, rival matches, dismiss' trick doesn't work."),
]
for i, (a, b, c, d) in enumerate(res):
    r = 51 + i
    fg.cell(r, 2, a); fg.cell(r, 3, b); fg.cell(r, 4, c); fg.cell(r, 5, d)
    if isinstance(b, float):
        fg.cell(r, 3).number_format = "0.0%"
from openpyxl.cell.cell import MergedCell
for c in (6, 7, 8, 9, 10, 11):
    for r in range(53, 62):
        if not isinstance(fg.cell(r, c), MergedCell):
            fg.cell(r, c).value = None
fg["B62"] = ("~3 fights a game (1.5 per family; 88% of games have one). A won raid moves the gap ~¥16,800. Police raids 0.39 per family "
             "(0.55 without fights). Bankruptcies 0%.")

# ---------------------------------------------------------------- README
rd = wb["README"]
rd["B2"] = "NINKYŌ 任俠 — Numbers Sheet v13"
rd["B3"] = ("Game data + balance model · Nov 10, 2026 · matches GDD v3.0 (v13 = v12 + Stage 2 fights: Raid v1, decided Nov 10). "
            "Stage 1 economy numbers unchanged.")
rd["C30"] = "Stage 2 fight rules: win-chance calculator, odds grid, raid value per business, v11 simulation results."
rd["C32"] = "Side-by-side results and charts of the scripted Stage 1 economy plans (fights are simulated in Simulations/v11_sim)."
rd["C44"] = ("Only free gang members fight. Raid first (v13): Defense = staff + 1.5 × free gang members; losses permanent; rising Suspicion; "
             "Village and Shops can be raided (costly in Trust). Takeover later.")
wb.save(OUT)
print("saved", OUT)
