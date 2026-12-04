"""Export Ninkyō game data from numbers sheet v17 (v16 exporter + takeover + opportunities from Settings V17). Was: numbers sheet v16 (v15 exporter + greyBonus from Settings V16).
v14 adds: unlock (venue/den can't be started before a month), converting.demolishMonths = 0, rivalTiers (six tiers, rank rule, first mover's cash per tier).
Usage: python3 export_game_data_v10.py Ninkyo_Numbers_v10_2026-11-09.xlsx OUT_DIR
The sheet must be recalculated first (open and save it in Excel, or LibreOffice headless convert).
v10 = v9 exporter + 18 plan rows + new sections: selling, converting, staffing, netWorth,
rival.v10, balanceTest. Empty spaces need no guard: that is Map guards = 0 (no extra flag).
v12 adds: town.zones[].priceRisePerBlockSold (land boom per zone) and blockEffects (Village Suspicion, Shops business income).
v13 adds: `fights` (Stage 2 Raid v1, all rules + rival fight numbers). `fights_stage2` and rival.stage2FightRules are kept
for the Stage 1 data types (same named cells); Stage 2 code reads `fights` only."""
import json, sys, os
from openpyxl import load_workbook
src, out = sys.argv[1], sys.argv[2]
wb = load_workbook(src, data_only=True)


def nv(name):
    sh, ref = list(wb.defined_names[name].destinations)[0]
    return wb[sh][ref.replace("$", "")].value


ver = os.path.basename(src).replace("Ninkyo_Numbers_", "").replace(".xlsx", "").replace("_", "-", 1)
MONTHS = nv("Months")
data = {
  "_about": f"Ninkyō game data (Stage 1 + Stage 2 fights). Exported from {os.path.basename(src)}. Change numbers in the sheet, then re-export. Never hard-code these in the game code.",
  "version": ver,
  "game": {"months": MONTHS, "currency": "¥"},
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
                "raidEffect": "Lose your open business with the highest suspicion per month"},
  "bribe": {"firstCost": nv("BribeBase"), "costIncreasePerBribe": nv("BribeEscalation"), "suspicionRemoved": nv("BribeHeatDrop"), "maxPerMonth": nv("BribeMaxPerMonth")},
  "trust": {"incomeEffectAtExtremes": nv("TrustEffect"), "formula": "income x (1 + (trust - 50) / 50 x incomeEffectAtExtremes)", "loseAt": nv("TrustLoss"), "max": 100},
  "land": {"valueGrowthPerMonth": nv("LandGrowth"), "businessValueShareOfBuildCost": nv("BizValueShare"), "priceRisePerBlockSold": nv("PriceRisePerBlockSold"),
           "priceRiseRule": "Each block bought by either family multiplies the price of every remaining free block by (1 + that zone's town.zones[].priceRisePerBlockSold): Empty spaces use priceRisePerBlockSold, Village and Shops their own smaller rate. Keep ONE net counter (buy +1, sale -1); a free block's price = base x (1 + its zone rate) ^ net. Starting blocks don't count."},
  "turnOrder": {"coinFlip": nv("CoinFlip") == "Yes", "firstMoverStartCash": nv("FirstMoverStartCash"),
                "rule": "A coin flip at the start decides who moves first every month for the whole game. The first mover starts with the current rival tier's firstMoverStartCash (rivalTiers.tiers[].firstMoverStartCash; this value = tiers 1-3); the other family starts with start.cash."},
  "cashTiming": {"rule": "Payday at the start of the month: this month's income comes in and all salaries go out before the Street Report. Anything that earns this month pays the moment you get it (a Village or Shops block when bought, a Street stall when built and staffed, any business when it is staffed on opening). Every purchase must be covered by cash in hand; a recruit pays the recruit cost plus the first salary. Payday is recalculated when the fee level changes, gang members are dismissed, or a business is staffed, sold or converted (income already paid this month for a business that is sold or converted is kept). Only payday can take cash below 0; still below 0 at End month = bankrupt.",
                 "dismiss": "Free gang members only. This month's salary comes back; the recruit cost is not refunded. The rival never dismisses."},
  "shops": {"rentPerMonth": nv("ShopRent"), "unsafeAboveSuspicion": nv("UnsafeHeat"), "unsafeRentMultiplier": nv("UnsafeRentMult")},
  "selling": {"allowed": nv("SellAllowed") == "Yes", "agentFee": nv("SellAgentFee"),
              "marketDrop": "undoOneBoom" if nv("SellDropRule") == "Undo one boom" else nv("SellDropRule"),
              "rule": "Only Empty spaces you own, with or without a business. First the market drops (every free block's price ÷ (1 + land.priceRisePerBlockSold)), then you receive the block's current price × (1 − agentFee). A business on it is lost (its value leaves Net Worth) and you get the land price only. Its guards and staff become free. Allowed in the month it was bought. The rival never sells."},
  "converting": {"allowed": nv("ConvertAllowed") == "Yes", "demolishFeeShareOfOldBuildCost": nv("DemolishFeeShare"), "demolishMonths": nv("DemolishMonths"),
                 "rule": "Change a business into another type (up or down). Pay the demolition fee (share × OLD build cost) + the NEW build cost. The old business is lost (its value leaves Net Worth; its staff become free); this month's income already paid for it is kept. The new business starts building after demolishMonths, then takes its normal build time, and opens once staffed. Trust on build applies to the new business."},
  "staffing": {"onOpening": nv("StaffOnOpen") == "Yes",
               "rule": "Building hires nobody. A business only opens (earns, adds Suspicion, monthly Trust) once its gang members are assigned; staffing hires the missing ones (recruit cost + first salary) and pays this month's income at once. While empty or under construction an Empty space needs zone guards (Empty space guards = 0)."},
  "netWorth": {"emptySpaces": "saleValue" if nv("EmptyLandNetWorth") == "Sale value" else "book",
               "rule": "Net Worth = cash + land + business value. Each owned Empty space counts at what it would sell for now (current price × (1 − selling.agentFee), no market drop). Village, Shops and HQ count at book value (price paid, +land.valueGrowthPerMonth each month)."},
  "blockEffects": {"villageSuspicionPerBlockPerMonth": nv("VillageSuspicion"), "shopsBusinessIncomeBonusPerBlock": nv("ShopBusinessBonus"),
                   "rule": "Each owned Village block adds villageSuspicionPerBlockPerMonth to the month's Suspicion change (step 5, counted at month end, like business Suspicion). Each owned Shops block multiplies the income of all your open businesses by (1 + shopsBusinessIncomeBonusPerBlock x Shops blocks owned), before the Trust effect; it is part of payday and recalculated when a Shops block is bought."},
  "balanceTest": {"variedHabits": nv("BalanceVariedHabits") == "Yes", "reserveSpreadMonths": nv("BalanceReserveSpread"), "bribeSpread": nv("BalanceBribeSpread"),
                  "rule": "npm run balance: in each mirror-match game each family plays the rival rules with its own reserve (rule 2 ± reserveSpreadMonths, uniform) and bribe threshold (rule 1 ± bribeSpread, whole number). Report first-mover wins for these games (target 47–53%) and also for identical bots."},
}
ws = wb["Map"]; zones = []
for r in range(6, 16):
    code = ws.cell(r, 15).value
    if not code: continue
    v = lambda c: None if ws.cell(r, c).value in ("-", None) else ws.cell(r, c).value
    zones.append({"code": code, "name": ws.cell(r, 16).value, "canTake": v(17) == "Y", "canBuild": v(18) == "Y",
                  "price": v(19), "guards": v(20) if ws.cell(r, 20).value != "-" else None, "countPerTown": v(21), "role": ws.cell(r, 22).value,
                  "priceRisePerBlockSold": v(23)})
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
data["rival"] = {"note": "Generic rule-based rival. Same start and rules as the player. No limit on actions per month: after each action it re-reads the list from the top and keeps going while it can afford moves and keep its reserve. maxActionsPerMonth is a difficulty knob (99 = no limit). v10 additions in rival.v10.",
  "maxActionsPerMonth": nv("RivalActionsPerMonth"),
  "rules": [{"priority": ws.cell(r, 2).value, "if": ws.cell(r, 3).value, "then": ws.cell(r, 4).value,
             "threshold": None if ws.cell(r, 5).value == "-" else ws.cell(r, 5).value, "unit": ws.cell(r, 6).value} for r in range(16, 23)],
  "v10": {"minEarnMonthsToBuild": nv("RivalMinEarnMonths"), "convertMinIncomeGain": nv("RivalConvertMinGain"),
          "convertMinEarnMonths": nv("RivalConvertMinMonths"), "convertWhen": "afterBuy", "staffFirst": True, "sellsLand": False,
          "rule": "Start of its turn (free): staff every business that is ready, hiring as needed. Rule 3 only builds a business that would earn for at least minEarnMonthsToBuild months (months - opening month + 1). After rule 5 (buy) finds nothing affordable: convert its lowest-earning ready business into the best affordable type that earns at least convertMinIncomeGain x as much and earns for at least convertMinEarnMonths (counting demolition), keeping the reserve; skips gambling dens when rule 4 says so. Converting counts as an action. Never sells land."},
  "stage2FightRules": [{"priority": ws.cell(r, 2).value, "if": ws.cell(r, 3).value, "then": ws.cell(r, 4).value,
             "threshold": ws.cell(r, 5).value, "unit": ws.cell(r, 6).value} for r in range(29, 33)]}
data["fights_stage2"] = {"note": "NOT in Stage 1. Kept here so numbers live in one place.",
  **{k: nv(k) for k in ("FightHome", "FightSharpness", "FightResponse", "FightPrepCost", "FightHeatAtt", "FightHeatDef", "FightTrustAtt",
      "FightWinInjAtt", "FightWinInjDef", "FightLoseInjAtt", "FightLoseInjDef", "InjuryMonths", "RaidCloseMonths",
      "RaidStealMonths", "FightMaxPerMonth", "FightFirstMonth")}}
yes = lambda n: nv(n) == "Yes"
data["fights"] = {
  "enabled": yes("FightsEnabled"),
  "home": nv("FightHome"), "sharpness": nv("FightSharpness"), "response": nv("FightResponse"), "prepCost": nv("FightPrepCost"),
  "suspAtt": nv("FightHeatAtt"), "suspAttStep": nv("FightHeatAttStep"), "suspDef": nv("FightHeatDef"), "trustAtt": nv("FightTrustAtt"),
  "winLossAtt": nv("FightWinInjAtt"), "winLossDef": nv("FightWinInjDef"), "loseLossAtt": nv("FightLoseInjAtt"), "loseLossDef": nv("FightLoseInjDef"),
  "closeMonths": nv("RaidCloseMonths"), "stealMode": "payday", "maxPerMonth": nv("FightMaxPerMonth"), "firstMonth": nv("FightFirstMonth"),
  "townTargets": yes("FightTownTargets"), "villageRaidTrust": nv("FightVillageRaidTrust"), "shopsRaidTrust": nv("FightShopsRaidTrust"),
  "nearVillageTrust": nv("FightNearVillageTrust"), "cooldownMonths": 0,
  "rival": {"style": "rival", "strikeBackChance": nv("RivalRetaliateChance"), "weakAt": nv("RivalStrikeSpare"),
            "minChance": nv("RivalStrikeChance"), "minSwing": nv("RivalRaidMinSwing"), "minEdge": nv("RivalRaidMinEdge"),
            "matchMax": nv("RivalSpareCap"), "baseChest": nv("RivalChestMin"), "matchLowest2": nv("RivalChestLookback") == 2,
            "trustFloor": nv("RivalFightTrustFloor"), "maxSuspicion": nv("RivalFightMaxSuspicion"),
            "townTargets": yes("RivalRaidsTown"), "dismissAbove": yes("RivalDismissAboveChest"), "reserveMonths": nv("RivalReserveMonths")},
  "rules": {
    "targets": "Open (staffed) businesses, and Village / Shops blocks that are guarded and not closed (if townTargets). Not HQ, Empty spaces, businesses under construction or waiting for staff, or anything closed by a raid.",
    "order": "During planning, once per month from firstMonth: pick a target and a number of free gang members (hire missing ones). Pay prepCost per fighter now. The order is secret until Street Life. Ordered fighters stay free and can't be used for other moves.",
    "defense": "Counted when the fight resolves: target's staff/guards + response x the defender's free gang members.",
    "winChance": "A^sharpness / (A^sharpness + (home x defense)^sharpness). Shown before confirming ('Win chance now').",
    "resolve": "Street Life, before the month results. The first mover's fight first; members lost in it can't fight or defend in the second. If the target is no longer valid or no fighters are left: cancelled, prepCost refunded, no Suspicion or Trust, doesn't count as a fight.",
    "losses": "Lost for good (no injuries). Attacker wins: round(winLossAtt x fighters) / round(winLossDef x defenders); attacker loses: loseLossAtt / loseLossDef. Round half up. Defenders = target's staff/guards + the defender's free gang members; free ones are lost first, then the target's staff/guards (a business goes back to 'Ready, needs N'; a Village/Shops block is unguarded and earns nothing until guarded). Lost members' salary for this month stays paid.",
    "won": "The target closes for the next closeMonths paydays (reopens at the start of month N + closeMonths + 1). While closed: no income, Suspicion, monthly Trust or block effect (Village −1 Suspicion / Shops +5%); can't be raided by the police or the other family; still counts in Net Worth. Converting it ends the closure. Loot: the attacker receives the target's line from this month's payday (business income, Village fee or Shops rent, after the Trust effect); the defender's cash is not touched.",
    "costs": "Attacker: Suspicion + (suspAtt + suspAttStep x fights it started before), Trust − (trustAtt + villageRaidTrust if a Village + shopsRaidTrust if Shops + nearVillageTrust if a business/Shops target shares a side with any Village block). Defender: Suspicion + suspDef. Added at month end (step 5/6); no watched-space multiplier.",
    "rival": "Before its economy turn: (1) if hit last month, strike back at your best target if it can reach strikeBackChance; (2) else if you have <= weakAt free gang members, raid your best target if it can reach minChance, the target's gap swing (loot + closed months of its line) >= minSwing, and expected gain >= minEdge x cost (prep, hires, expected losses, Trust); it may hire fighters if its reserve holds. Never raids Villages/Shops unless townTargets, never below trustFloor Trust, not above maxSuspicion. (3) War chest: keep free gang members = your lowest free count over the last 2 months (end of month), up to matchMax, never below baseChest from firstMonth; hire up to it keeping its reserve; after its economy turn dismiss free gang members above it."
  },
}
data["testAnchors"] = {"note": f"Engine check: with demand fixed to its EXPECTED value, normal empty spaces (no bonus/watched), automatic hiring, businesses staffed as soon as they are ready, police raids applied, and these scripted {MONTHS}-month plans, every month and the final Net Worth (Empty spaces at sale value) must match within 1%.",
  "honestFinalNetWorth": round(wb["Sim Summary"]["C6"].value), "greedyFinalNetWorth": round(wb["Sim Summary"]["D6"].value), "plans": "See docs/test-plans.json"}

# ---- v14: early lock + rival v2 tiers
data["unlock"] = {"ent": nv("VenueFromMonth"), "gam": nv("DenFromMonth"),
                  "rule": "A business type can't be STARTED (built, or chosen as the target of a convert) before this month, for both families. Types not listed are free from month 1."}
ws = wb["Businesses"]
for i, b in enumerate(data["businesses"]):
    b["availableFromMonth"] = ws.cell(6 + i, 24).value
ws = wb["Rival v2"]
ntiers = nv("RivalTiers")
tiers = [{"tier": i + 1, "eco": {}, "fight": {}} for i in range(ntiers)]
r = 6
while ws.cell(r, 3).value not in (None, "END"):
    key = ws.cell(r, 3).value
    for i in range(ntiers):
        v = ws.cell(r, 4 + i).value
        if v is None:
            continue
        if v in ("Yes", "No"):
            v = v == "Yes"
        if isinstance(v, float) and v == int(v) and key.split(".")[-1] not in ("reserveMonths", "chestRatio", "minChance", "strikeBackChance", "minEdge", "convertMinGain", "behindAt", "aheadAt"):
            v = int(v)
        parts = key.split(".")
        if len(parts) == 1:
            tiers[i][key] = v
        else:
            o = tiers[i]
            for p in parts[:-1]:
                o = o.setdefault(p, {})
            o[parts[-1]] = v
    r += 1
for t in tiers:
    if not t["fight"]:
        t["fight"] = None
data["rivalTiers"] = {
    "note": "Rival v2 (v14, tiers 4-6 updated in v15: eco.shopsFrom = Shops first in the buying order from that month; fight.late = from month late.from these fight keys replace the normal ones). One difficulty for the player; the game keeps a rival rank between games. eco/fight list the habits that differ from the base rival (rival.rules, rival.v10, fights.rival); fight = null means fights.rival as it is. Posture: from month 4, when the rival's Net Worth is behind/ahead of the player's by the given share, the habits under posture.behind / posture.ahead replace the normal ones for that month.",
    "rank": {"startTier": nv("RivalStartTier"), "afterWin": nv("RivalRankUp"), "afterLoss": -nv("RivalRankDown"),
             "rule": "Stored between games. Win: one tier up (max = the top tier). Loss: one tier down (min = tier 1). The coin-flip screen shows that tier's firstMoverStartCash."},
    "tiers": tiers,
}
data["greyBonus"] = {"PORT": {"bar": nv("GreyPortBar")}, "OFF": {"rest": nv("GreyOfficesRest")}, "FAC": {"stall": nv("GreyFactoryStall")}}
data["greyBonusRule"] = "v16: a business sharing a side with a grey block listed in greyBonus (zone code -> business id -> multiplier) earns that multiplier on its base income, on top of the station/shrine bonus, the Shops bonus, demand and Trust. A block next to two matching grey blocks takes the larger multiplier (no stacking). Same for both families."
data["takeover"] = {"fromMonth": nv("TakeoverFromMonth"), "targets": "business", "rivalFromTier": nv("TakeoverRivalFromTier"),
    "rule": "v17: from fromMonth, the attacker of an open BUSINESS chooses when ordering: Take or Just close. If a Take attack is won, the block and its business change owner instead of closing for 2 paydays: the attacker's surviving fighters staff it at once if there are enough (else it waits 'Ready · needs N'); it earns for its new owner from next month (this month it pays neither family, the defender keeps what payday already paid). Loot as today. Net Worth moves with it (land book value, 70% business value). The defender's staff on it become free. Village and Shops targets: close only. The rival chooses Take only from rivalFromTier, when the expected gain covers the cost."}
data["opportunities"] = [{"id": "olympic", "name": "Olympic construction contract", "announceMonth": nv("OfferAnnounceMonth"), "month": nv("OfferMonth"),
    "cost": nv("OfferCost"), "perMonth": nv("OfferPerMonth"), "lastMonth": nv("OfferLastMonth")}]
data["opportunityRules"] = {"rivalSavesFromTier": nv("OfferRivalSavesFromTier"), "rivalSaveMonths": nv("OfferRivalSaveMonths"),
    "rule": "v17: shared offers. From announceMonth the Street Report shows the coming offer. In `month` each family may take each offer once, paying `cost` from cash in hand (all at once). It then pays perMonth at every payday from month+1 to lastMonth (not changed by demand or Trust). Net Worth counts the payments still to come. The rival takes an offer at the start of its turn when it has the cash in hand (no reserve check); from rivalSavesFromTier it also keeps the cost on top of its reserve for rivalSaveMonths months before."}
data["balanceTest"]["v17"] = "v17: per tier in Simulations/v15_sim: hregress_v17.ts (FIX=1); Step 5 findings in Exploration Checkpoint 9."
data["balanceTest"]["v16"] = "v16: balance per tier in Simulations/v14_sim with every family choosing business + space by real income (placeAware): hregress_v16.ts (FIX=1); fairness hfairgrey.ts; see Exploration Checkpoint 8."
data["balanceTest"]["v15"] = "v15: balance is checked per tier in Simulations/v14_sim (hstep3.ts, hregress.ts with the attacker-income sim fix); see Exploration Checkpoint 7."
data["balanceTest"]["v14"] = "v14: the mirror gate (rival vs rival) no longer describes the game, because the rival has tiers and the player is not a rival clone. Balance is checked in Simulations/v13_sim with a pool of styles (hfair.ts) and per-tier ladders (hladder.ts); see Sim Report v12."
os.makedirs(out, exist_ok=True)
json.dump(data, open(os.path.join(out, "game-data.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
plans = {}
for sh, key in (("Sim - Honest", "honest"), ("Sim - Greedy", "greedy")):
    ws = wb[sh]; months = []
    for r in range(7, 7 + MONTHS):
        g = lambda c: ws[f"{c}{r}"].value or 0
        months.append({"month": ws[f"A{r}"].value, "buyVillage": g("B"), "buyShop": g("C"), "buyEmptySpace": g("D"),
                       "build": {"stall": g("E"), "rest": g("F"), "bar": g("G"), "ent": g("H"), "gam": g("I")},
                       "feeLevel": ws[f"J{r}"].value, "bribe": g("K"),
                       "expected": {"cash": round(ws[f"AO{r}"].value, 2), "netWorth": round(ws[f"AR{r}"].value, 2),
                                    "trust": ws[f"AT{r}"].value, "suspicion": ws[f"AS{r}"].value, "gangMembers": ws[f"AB{r}"].value,
                                    "raid": ws[f"BJ{r}"].value == "RAID"}})
    plans[key] = months
json.dump({"_about": f"Scripted {MONTHS}-month plans from the numbers sheet with month-by-month results. Use as engine regression tests (expected demand, normal spaces, auto-hire, staff when ready, raids applied). Months 13-18 add no moves.", **plans},
          open(os.path.join(out, "test-plans.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("exported", ver)
