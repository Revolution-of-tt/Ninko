"""Numbers sheet v17 = v16 + Step 5 (Dec 1, 2026, Exploration Checkpoint 9):
- Takeover: from month 13 a won attack on a business may TAKE it (the attacker's choice; else it closes as before). The rival takes only from tier 5.
- Late-game offer ("Olympic contract"): announced in month 11, open in month 13: pay ¥20,000, get ¥6,000 at every payday in months 14-18. Both families may take it.
  The rival takes it when it has the cash; from tier 5 it saves for it from 2 months before.
- Every other number unchanged (hidden free gang members tested and parked). Loads v16 (formulas kept); adds Settings rows V17 + notes.
Recalculate with LibreOffice before exporting. Usage: python3 build_numbers_sheet_v17.py [v16.xlsx] [v17.xlsx]
"""
import sys
from copy import copy
from openpyxl import load_workbook
from openpyxl.workbook.defined_name import DefinedName
SRC = sys.argv[1] if len(sys.argv) > 1 else "../Numbers/Ninkyo_Numbers_v16_2026-11-28.xlsx"
OUT = sys.argv[2] if len(sys.argv) > 2 else "../Numbers/Ninkyo_Numbers_v17_2026-12-01.xlsx"
wb = load_workbook(SRC)


def style_like(ws, src, dst):
    s, d = ws[src], ws[dst]
    d.font, d.fill, d.border, d.alignment, d.number_format = copy(s.font), copy(s.fill), copy(s.border), copy(s.alignment), s.number_format


def name(n, ref):
    if n in wb.defined_names:
        del wb.defined_names[n]
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


st = wb["Settings"]
rows17 = [
    ("V17 (decided Dec 1: Exploration Checkpoint 9)", None, None, None, None),
    ("Takeover: from month", 13, "month", "From this month a won attack on an open business can take it (attacker's choice: take or just close). Village and Shops: close only.", "TakeoverFromMonth"),
    ("Takeover: the rival takes from tier", 5, "tier", "Rival tiers below this always just close (protects first-timers; tier 4 too, the 3->4 step is steep already).", "TakeoverRivalFromTier"),
    ("Offer: announced in month", 11, "month", "The Street Report shows the coming offer from this month (so families can save).", "OfferAnnounceMonth"),
    ("Offer: open in month", 13, "month", "Olympic construction contract. Open this month only; both families may take it once.", "OfferMonth"),
    ("Offer: cost", 20000, "¥", "Paid at once from cash in hand.", "OfferCost"),
    ("Offer: pays every payday", 6000, "¥/month", "From the next month to the last month (months 14-18 = 5 paydays = ¥30,000; +¥10,000).", "OfferPerMonth"),
    ("Offer: last payment month", 18, "month", "Net Worth counts the payments still to come.", "OfferLastMonth"),
    ("Offer: the rival saves for it from tier", 5, "tier", "Every tier takes it when it has the cash that month (no reserve check); from this tier it also saves for it.", "OfferRivalSavesFromTier"),
    ("Offer: the rival saves for", 2, "months", "Keeps the offer's cost on top of its reserve in the months before.", "OfferRivalSaveMonths"),
]
for i, (label, value, unit, note, nm) in enumerate(rows17):
    r = 111 + i
    st.cell(r, 2, label); style_like(st, "B106" if value is None else "B107", f"B{r}")
    if value is not None:
        st.cell(r, 3, value); style_like(st, "C99", f"C{r}")
        st.cell(r, 4, unit); style_like(st, "D107", f"D{r}")
        st.cell(r, 5, note); style_like(st, "E107", f"E{r}")
        name(nm, f"Settings!$C${r}")

wb["Fights"]["B66"] = ("v17 (Dec 1): Takeover from month 13 (take or just close; businesses only; the rival takes from tier 5). Fight numbers unchanged. "
                       "Earlier or wider takeover snowballed (Checkpoint 9). Hidden free gang members tested and parked.")
rv2 = wb["Rival v2"]
r = rv2.max_row + 2
rv2.cell(r, 2, "v17 (Dec 1): Takeover from month 13 (rival takes from tier 5) + Olympic contract in month 13 (rival saves for it from tier 5). "
               "Designer style: tiers 1-3 -2 to -3, tier 4 -5, tiers 5-6 -4 to -6; first-timer models unchanged (Checkpoint 9).")
rd = wb["README"]
rd["B2"] = "NINKYŌ 任俠 — Numbers Sheet v17"
rd["B3"] = ("Game data + balance model · Dec 1, 2026 · matches GDD v3.4 (v17 = v16 + Takeover from month 13 and the Olympic contract offer in month 13; "
            "Settings V17). v16 = grey-block bonus; every rival tier picks business + space by real income.")
wb.save(OUT)
print("saved", OUT)
