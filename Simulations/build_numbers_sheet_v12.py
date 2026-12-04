"""Numbers sheet v12 = v11 + Village/Shops changes (Nov 9, after R2 playtest):
- Land boom per zone: Village and Shops prices rise 3% per block bought (Empty spaces stay 9%).
- Each owned Village block: -1 Suspicion per month ("the townspeople cover for you").
- Each owned Shops block: +5% income for all your businesses ("the shopping street brings customers").
Head start unchanged (11,150 -> 50.0% with varied habits). Loads v11 (formulas kept). Usage:
    python3 build_numbers_sheet_v12.py [v11.xlsx] [v12.xlsx]
"""
import sys
from copy import copy
from openpyxl import load_workbook
from openpyxl.workbook.defined_name import DefinedName
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v11_2026-11-09.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v12_2026-11-09.xlsx"
wb = load_workbook(SRC)


def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


st = wb["Settings"]
rows = [
    ("V12 RULES (chosen Nov 9: Village and Shops worth buying all game)", None, None, None, None),
    ("Land boom for Village and Shops", 0.03, "% per block bought", "Village and Shops prices rise this much per block bought (Empty spaces use the main land boom, 9%). A sale undoes one step at each zone's own rate.", "VillageShopPriceRise"),
    ("Village effect: Suspicion", -1, "per Village block per month", "\"The townspeople cover for you\": every Village block you own lowers your Suspicion each month (added to the month's Suspicion change).", "VillageSuspicion"),
    ("Shops effect: business income", 0.05, "% per Shops block", "\"The shopping street brings customers\": every Shops block you own raises the income of ALL your businesses by this much (both Shops = +10%).", "ShopBusinessBonus"),
]
for i, (label, value, unit, note, nm) in enumerate(rows):
    r = 85 + i
    st.cell(r, 2, label); style_like(st, "B72" if value is None else "B74", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C74", f"C{r}")
        st[f"C{r}"].number_format = "0%" if isinstance(value, float) else "0"
        st.cell(r, 4, unit); style_like(st, "D74", f"D{r}")
        st.cell(r, 5, note); style_like(st, "E74", f"E{r}")
        name(nm, f"Settings!$C${r}")
st["E41"] = ("v10: the main pacing knob for EMPTY SPACES (correlation +0.83 with the fill month). Empty spaces 90% owned ~month 10–11. "
             "v12: Village and Shops use their own, smaller rate (see V12 RULES).")

mp = wb["Map"]
mp["W5"] = "Land boom %"; style_like(mp, "V5", "W5")
for r, f in ((6, "=VillageShopPriceRise"), (7, "=VillageShopPriceRise"), (8, "=PriceRisePerBlockSold")):
    mp[f"W{r}"] = f; style_like(mp, "S6", f"W{r}"); mp[f"W{r}"].number_format = "0%"
for r in range(9, 16):
    mp[f"W{r}"] = "-"
mp["V6"] = "Protection fees · each family starts with 2 · v12: −1 Suspicion per block per month"
mp["V7"] = "Shop rent · v12: +5% income for all your businesses per block"
name("ZoneBoom", "Map!$W$6:$W$15")

for shn in ("Sim - Honest", "Sim - Greedy"):
    ws = wb[shn]
    for r in range(7, 25):
        al = ws[f"AL{r}"].value
        assert al.endswith(f"*AI{r}"), al
        ws[f"AL{r}"] = al + f"*(1+M{r}*ShopBusinessBonus)"
        bh = ws[f"BH{r}"].value
        old = f"-HeatCooldown-K{r}*BribeHeatDrop"
        assert old in bh, bh
        ws[f"BH{r}"] = bh.replace(old, f"+L{r}*VillageSuspicion{old}")
    ws["A2"] = ws["A2"].value + " v12: Villages lower Suspicion, Shops raise business income."

r = wb["README"]
r["B2"] = "NINKYŌ 任俠 — Numbers Sheet v12"
r["B3"] = ("Game data + balance model for the Stage 1 MVP · Nov 9, 2026 · matches GDD v2.4 "
           "(v12 = v11 + Village/Shops land boom 3%, Village −1 Suspicion, Shops +5% business income)")
for rr in range(1, r.max_row + 1):
    if r.cell(rr, 2).value == "Land boom":
        r.cell(rr, 3).value = ("Every block bought raises the price of remaining free blocks: Empty spaces +9%, Village and Shops +3% (v12). "
                               "A sale undoes one rise.")
wb.save(OUT)
print("saved", OUT)
