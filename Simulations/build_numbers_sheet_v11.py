"""Numbers sheet v11 = v10 + one change (Nov 9, after R2 step 5):
the rival's convert minimum earning months 3 → 4 (RivalConvertMinMonths), so the game
plays exactly as simulated (the sim applied the 4-month build rule to converts too).
Also records the three selling fixes built in R2. Loads v10 (formulas kept). Usage:
    python3 build_numbers_sheet_v11.py [v10.xlsx] [v11.xlsx]
"""
import sys
from copy import copy
from openpyxl import load_workbook
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v10_2026-11-09.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v11_2026-11-09.xlsx"
wb = load_workbook(SRC)
sh, ref = list(wb.defined_names["RivalConvertMinMonths"].destinations)[0]
cell = wb[sh][ref.replace("$", "")]
assert cell.value == 3, cell.value
cell.value = 4
row = cell.row
wb[sh].cell(row, 7).value = ("v11: was 3. Same as new builds: the rival never starts or converts a business that can't earn 4 months "
                             "(counts demolition + build time). This is what the v10 simulation actually tested.")
r = wb["README"]
r["B2"] = "NINKYŌ 任俠 — Numbers Sheet v11"
r["B3"] = ("Game data + balance model for the Stage 1 MVP · Nov 9, 2026 · matches GDD v2.3 "
           "(v11 = v10 + rival convert minimum 4 months; the three R2 selling fixes recorded below)")
# find the v10 rules block in README and add the selling fixes after 'Sell land'
for rr in range(1, r.max_row + 1):
    if r.cell(rr, 2).value == "Sell land":
        r.cell(rr, 3).value = (r.cell(rr, 3).value + " R2 fixes (Nov 9): a block sold in the month it was bought returns its price − 3%; "
                               "after selling land you can't buy land that month; a business started this month can't be sold until next month.")
st = wb["Settings"]
for rr in range(1, st.max_row + 1):
    if st.cell(rr, 2).value == "Selling allowed":
        st.cell(rr, 5).value = (st.cell(rr, 5).value + " R2 fixes: sold in the month bought = price paid − 3%; no buying land after a sale that month; "
                                "a business started this month can't be sold until next month (closes two money loops; the rival never sells, so balance is unchanged).")
wb.save(OUT)
print("saved", OUT, "· changed", sh, ref, "3 → 4")
