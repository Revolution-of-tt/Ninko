"""Numbers sheet v9 = v8 + payday at the start of the month, Dismiss, 'Street stall' name.
No numbers change. Loads v8 (formulas kept) and edits text only."""
from copy import copy
from openpyxl import load_workbook

SRC = "/home/claude/ninkyo/Ninkyo_Numbers_v8_2026-11-07.xlsx"
OUT = "/home/claude/ninkyo/Ninkyo_Numbers_v9_2026-11-08.xlsx"
wb = load_workbook(SRC)

r = wb["README"]
r["B2"] = "NINKYŌ 任俠 — Numbers Sheet v9"
r["B3"] = ("Game data + balance model for the Stage 1 MVP · Nov 8, 2026 · matches GDD v2.0 "
           "(v9: payday at the start of the month, Dismiss, 'Street stall' name; no numbers changed)")
r["C37"] = ("Hired like employees: one-time recruit cost + monthly salary, paid even when free. Shown as working / total. "
            "A business's gang members also guard its block. Free ones can be dismissed (Nov 8).")

# New block of rules under the Nov 6 rules (rows 45 and up are re-used by moving later rows down)
ws = r
insert_at = 45
n_new = 7
ws.insert_rows(insert_at, n_new)
label_font = copy(ws["B44"].font); text_font = copy(ws["C44"].font)
head_font = copy(ws["B34"].font)
rows = [
    ("RULES DECIDED NOV 8 (cash timing)", None),
    ("Payday", "When a month starts, this month's income comes in and all salaries go out, before the Street Report. The player then plans with the cash they have."),
    ("One earning rule", "Anything that earns this month pays the moment you get it: a Village or Shops block when bought, a Street stall when built."),
    ("Spending", "Every purchase must be covered by cash in hand. A recruit costs ¥300 + the first ¥100 salary up front (¥400). Cash can only go below ¥0 from payday itself."),
    ("Dismiss", "Free gang members only. This month's salary comes back; the recruit cost doesn't. The rival never dismisses."),
    ("Payday warning", "If payday leaves cash below ¥0, the Street Report and End month button warn. Still below ¥0 at End month = Bankrupt."),
    ("Same totals", "Only WHEN money moves changed, not how much. Month-end cash in both sims is identical; the game's check (Nov 8) found both plans affordable every month and the balance unchanged (51.1%, month 11.5)."),
]
for i, (a, b) in enumerate(rows):
    row = insert_at + i
    ws.cell(row, 2, a).font = head_font if b is None else label_font
    if b is not None:
        c = ws.cell(row, 3, b); c.font = text_font; c.alignment = copy(ws["C44"].alignment)

wb["Businesses"]["B6"] = "Street stall"

rv = wb["Rival"]
rv["C37"] = ("Can afford a block or building = cash in hand still ≥ the reserve (2 months of salaries) after the move and any hiring. "
             "With payday at the start of the month, cash in hand is the month-end cash.")
rv["C38"] = "Can afford a bribe = cash in hand covers it (a bribe protects against a raid). The rival never dismisses gang members."

wb.save(OUT)
print("saved", OUT)
