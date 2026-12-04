"""Export Ninkyō game data from the numbers sheet to game-data.json + test-plans.json.
Usage: python3 export_game_data.py Ninkyo_Numbers_v9_2026-11-08.xlsx OUT_DIR
The sheet must be recalculated first (open and save it in Excel, or run recalc)."""
import json, sys, os
from openpyxl import load_workbook
src, out = sys.argv[1], sys.argv[2]
wb = load_workbook(src, data_only=True)
def nv(name):
    sh, ref = list(wb.defined_names[name].destinations)[0]
    return wb[sh][ref.replace("$", "")].value
ver = os.path.basename(src).replace("Ninkyo_Numbers_", "").replace(".xlsx", "").replace("_", "-", 1)
data = {
  "_about": f"Ninkyō Stage 1 game data. Exported from {os.path.basename(src)}. Change numbers in the sheet, then re-export. Never hard-code these in the game code.",
  "version": ver,
  "game": {"months": nv("Months"), "currency": "¥"},
  "start": {"cash": nv("StartCash"), "gangMembers": nv("StartMembers"), "trust": nv("StartTrust"), "suspicion": nv("StartHeat"),
            "villageBlocks": nv("StartResidential"), "hqValue": nv("HQValue"), "hqGuards": nv("HQGuards"), "feeLevel": nv("StartFeeLevel")},
  "gangMembers": {"recruitCost": nv("RecruitCost"), "salaryPerMonth": nv("MemberUpkeep")},
  "demand": {"rolledPer": "town (one roll per month, shared by every business and both families)",
             "chances": {"slow": nv("ProbSlow"), "normal": round(1 - nv("ProbSlow") - nv("ProbBusy"), 4), "busy": nv("ProbBusy")},
             "shownAtStartOfMonth": True},
  "bonusSpace": {"incomeMultiplier": round(1 + nv("TrafficBonus"), 4), "priceMultiplier": nv("PrimeLandMult"),
                 "rule": "Empty space sharing a side with the Station or Shrine"},
  "watchedSpace": {"suspicionMultiplier": nv("PoliceHeatMult"), "priceMultiplier": nv("PoliceLandMult"),
                   "rule": "Empty space within 1 block (incl. diagonal) of the Police box. The multiplier applies only to Suspicion going up."},
  "suspicion": {"cooldownPerMonth": nv("HeatCooldown"), "raidAt": nv("RaidThreshold"), "afterRaid": nv("RaidResetHeat"), "warnAt": nv("WarnAt"),
                "raidEffect": "Lose your business with the highest suspicion per month"},
  "bribe": {"firstCost": nv("BribeBase"), "costIncreasePerBribe": nv("BribeEscalation"), "suspicionRemoved": nv("BribeHeatDrop"), "maxPerMonth": nv("BribeMaxPerMonth")},
  "trust": {"incomeEffectAtExtremes": nv("TrustEffect"), "formula": "income x (1 + (trust - 50) / 50 x incomeEffectAtExtremes)", "loseAt": nv("TrustLoss"), "max": 100},
  "land": {"valueGrowthPerMonth": nv("LandGrowth"), "businessValueShareOfBuildCost": nv("BizValueShare"), "priceRisePerBlockSold": nv("PriceRisePerBlockSold"),
           "priceRiseRule": "Each block bought by either family multiplies the price of every remaining free block by (1 + priceRisePerBlockSold). Starting blocks don't count."},
  "turnOrder": {"coinFlip": nv("CoinFlip") == "Yes", "firstMoverStartCash": nv("FirstMoverStartCash"),
                "rule": "A coin flip at the start decides who moves first every month for the whole game. The first mover starts with firstMoverStartCash; the other family starts with start.cash."},
  "cashTiming": {"rule": "Payday at the start of the month: this month's income comes in and all salaries go out before the Street Report. Anything that earns this month pays the moment you get it (a Village or Shops block when bought, a Street stall when built). Every purchase must be covered by cash in hand; a recruit pays the recruit cost plus the first salary. Payday is recalculated when the fee level changes or gang members are dismissed. Only payday can take cash below 0; still below 0 at End month = bankrupt.",
                 "dismiss": "Free gang members only. This month's salary comes back; the recruit cost is not refunded. The rival never dismisses."},
  "shops": {"rentPerMonth": nv("ShopRent"), "unsafeAboveSuspicion": nv("UnsafeHeat"), "unsafeRentMultiplier": nv("UnsafeRentMult")},
}
ws = wb["Map"]; zones = []
for r in range(6, 16):
    code = ws.cell(r, 15).value
    if not code: continue
    v = lambda c: None if ws.cell(r, c).value in ("-", None) else ws.cell(r, c).value
    zones.append({"code": code, "name": ws.cell(r, 16).value, "canTake": v(17) == "Y", "canBuild": v(18) == "Y",
                  "price": v(19), "guards": v(20), "countPerTown": v(21), "role": ws.cell(r, 22).value})
data["town"] = {"width": 8, "height": 5, "random": True, "zones": zones,
                "startOwnership": "Each family: HQ + 2 Village blocks, placed at random",
                "minBonusSpaces": nv("MinBonusSpaces"), "minHqDistance": nv("MinHqDistance"),
                "suggestedGuarantees": [f"At least {nv('MinBonusSpaces')} bonus spaces", "HQs not next to each other"]}
ws = wb["Businesses"]
data["businesses"] = [{"id": ws.cell(r, 3).value, "name": ws.cell(r, 2).value, "riskTier": ws.cell(r, 4).value, "buildCost": ws.cell(r, 5).value,
    "buildMonths": ws.cell(r, 6).value, "gangMembers": ws.cell(r, 7).value, "incomePerMonth": ws.cell(r, 8).value,
    "suspicionPerMonth": ws.cell(r, 9).value, "trustOnBuild": ws.cell(r, 10).value, "trustPerMonth": ws.cell(r, 11).value,
    "slowMultiplier": ws.cell(r, 12).value, "busyMultiplier": ws.cell(r, 13).value} for r in range(6, 11)]
ws = wb["Income"]
data["protectionFees"] = {"appliesTo": "all of a family's Village blocks (one level)",
    "levels": [{"id": ws.cell(r, 3).value, "name": ws.cell(r, 2).value, "feePerBlock": ws.cell(r, 4).value, "trustPerBlockPerMonth": ws.cell(r, 5).value} for r in range(6, 9)]}
ws = wb["Rival"]
data["rival"] = {"note": "Generic rule-based rival. Same start and rules as the player. No limit on actions per month: after each action it re-reads the list from the top and keeps going while it can afford moves and keep its reserve. maxActionsPerMonth is a difficulty knob (99 = no limit).",
  "maxActionsPerMonth": nv("RivalActionsPerMonth"),
  "rules": [{"priority": ws.cell(r, 2).value, "if": ws.cell(r, 3).value, "then": ws.cell(r, 4).value,
             "threshold": None if ws.cell(r, 5).value == "-" else ws.cell(r, 5).value, "unit": ws.cell(r, 6).value} for r in range(16, 23)],
  "stage2FightRules": [{"priority": ws.cell(r, 2).value, "if": ws.cell(r, 3).value, "then": ws.cell(r, 4).value,
             "threshold": ws.cell(r, 5).value, "unit": ws.cell(r, 6).value} for r in range(29, 33)]}
data["fights_stage2"] = {"note": "NOT in Stage 1. Kept here so numbers live in one place.",
  **{k: nv(k) for k in ("FightHome", "FightSharpness", "FightResponse", "FightPrepCost", "FightHeatAtt", "FightHeatDef", "FightTrustAtt",
      "FightWinInjAtt", "FightWinInjDef", "FightLoseInjAtt", "FightLoseInjDef", "InjuryMonths", "RaidCloseMonths",
      "RaidStealMonths", "FightMaxPerMonth", "FightFirstMonth")}}
data["testAnchors"] = {"note": "Engine check: with demand fixed to its EXPECTED value, normal empty spaces (no bonus/watched), automatic hiring, and these scripted plans, final Net Worth must match within 1%.",
  "honestFinalNetWorth": round(wb["Sim Summary"]["C6"].value), "greedyFinalNetWorth": round(wb["Sim Summary"]["D6"].value), "plans": "See docs/test-plans.json"}
os.makedirs(out, exist_ok=True)
json.dump(data, open(os.path.join(out, "game-data.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
plans = {}
for sh, key in (("Sim - Honest", "honest"), ("Sim - Greedy", "greedy")):
    ws = wb[sh]; months = []
    for r in range(7, 19):
        g = lambda c: ws[f"{c}{r}"].value or 0
        months.append({"month": ws[f"A{r}"].value, "buyVillage": g("B"), "buyShop": g("C"), "buyEmptySpace": g("D"),
                       "build": {"stall": g("E"), "rest": g("F"), "bar": g("G"), "ent": g("H"), "gam": g("I")},
                       "feeLevel": ws[f"J{r}"].value, "bribe": g("K"),
                       "expected": {"cash": round(ws[f"AO{r}"].value, 2), "netWorth": round(ws[f"AR{r}"].value, 2),
                                    "trust": ws[f"AT{r}"].value, "suspicion": ws[f"AS{r}"].value, "gangMembers": ws[f"AB{r}"].value}})
    plans[key] = months
json.dump({"_about": "Scripted 12-month plans from the numbers sheet with month-by-month results. Use as engine regression tests (expected demand, normal spaces, auto-hire).", **plans},
          open(os.path.join(out, "test-plans.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("exported", ver)
