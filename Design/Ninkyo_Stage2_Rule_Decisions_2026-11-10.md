# Ninkyō 任俠 — Stage 2 Rule Decisions (Raid v1)
*Nov 10, 2026 · decided by Tata in the Stage 2 design chat · builds on GDD v2.4 §11 and the Stage 2 Kickoff Brief §3 · goes into GDD v3.0 after the fight sims*

**Status:** rules decided; values marked 🧪 are set by the fight sims (Sim Report v11). Stage 1 economy numbers stay frozen.

---

## Unchanged from GDD v2.4 §11
- Only **free** gang members fight. **1 fight per month per family.** No fights in months 1–2.
- Win chance = A² ÷ (A² + (1.35 × D)²), shown before confirming.
- ¥200 per fighter · Trust −4 for the attacker.

## Decisions

| # | Topic | Decision |
|---|---|---|
| D1 | **Raid targets** | **Open (staffed) businesses, Village blocks and Shops blocks.** Not: HQ (future version), Empty spaces, businesses under construction or waiting for staff, any block already closed by a raid. A Village/Shops block must be fully guarded (earning) to be a target. |
| D1a | **Harming the town** | Raiding a **Village** costs the attacker extra Trust: 🧪 test −6 / −10 / −15. Raiding **Shops**: the normal −4 (🧪 check whether more is needed). **Pillar 3 changes** from "no command to harm townspeople" to *"you can hurt the town, but the town remembers."* |
| D2 | **Defense** | Target's guards/staff (bar 2, den 4, Village 1, Shops 2) **+ 0.75 × the defender's free gang members.** |
| D3 | **Losses (no injuries)** | Gang members hurt in a fight are **lost for good** (shown as "lost" on screen). Attacker wins: 20% of fighters / 50% of defenders lost. Attacker loses: 50% / 20%. Round to nearest (0.5 up). 🧪 rates re-checked because losses are permanent. A lost gang member's salary stops. |
| D3a | **Lost staff/guards** | A business that loses staff shows **"Ready · needs N"** (existing staff-on-opening rule): hire replacements (¥400 each) to reopen. A Village/Shops block that loses its guard earns nothing until guarded again. The rival restaffs first thing in its turn. |
| D4 | **What a won raid does (Option A)** | The target **closes for the next 2 paydays** and reopens at the start of month N+3. While closed it earns nothing, adds no Suspicion or monthly Trust, loses its special effect (Village −1 Suspicion, Shops +5%), and cannot be raided by the police or the other family. It still counts in Net Worth. *(B "business destroyed" and C "land back to the town" rejected: harsher, war-game risk, and they don't fit Village/Shops.)* |
| D4a | **Sell / convert a closed business** | Allowed (it's their land). **Converting ends the closure**: demolition + build time replace it. |
| D5 | **Stolen income** | The attacker receives the **target's income from this month's payday** (its business income line, Village fee or Shops rent; not the +5% Shops effect). **The defender's cash is not touched**: their loss is the 2 closed months. Busy month = bigger loot. 🧪 if swings are too big: steal the Normal-demand amount, or close for 1 month. |
| D6 | **Fights next to a Village** | Extra Trust for the attacker when a business/Shops target shares a side with any Village block: 🧪 test 0 / −2 / −5. (A Village target uses D1a instead.) Goal: stop Ninkyō becoming a war game. |
| D7 | **Pulling guards to fight** | **No** (Stage 2 v1). |
| D8 | **Rival war chest** | Rival matches the player's **lowest free count over the last 2 months**, max 5 (closes the "hire 5, rival matches, dismiss" exploit). The rival **may dismiss free gang members above its target** (new in Stage 2). The rival **may hire fighters for a raid** if its 2-month reserve still holds. |
| D9 | **Takeover** | Out of Stage 2 v1. Starting point for later: free gang members defend all your land at 0.75, including Empty spaces. |
| D10 | **Police** | Suspicion +20 attacker / +5 defender, **no ×1.5 watched multiplier**, added at month-order step 5. 🧪 gate: police raids per family ≤ +0.3 vs today's 0.54; if over, attacker +15. |
| D11 | **Timing & secrecy** | Fight orders are **secret until Street Life**. Defense is counted **when the fight resolves**. Confirm screen: "Win chance now: X%". 🧪 check this doesn't favour the second mover. |
| D12 | **Target changed before the fight** | If the target is no longer a valid target when the fight resolves (converted, sold, closed, raided by police), the fight is **cancelled with no cost** (no ¥, Suspicion or Trust). |

## Detail rules assumed for the sims (confirm or change)
- **Which defenders are lost:** free gang members first, then staff/guards of the target block.
- **Both families raid in the same month:** the first mover's fight resolves first. Gang members lost in it don't count in the second fight. Fighters who attacked still defend at home.
- **Rival fight rules:** (1) strike back at the attacker's best target if attacked last month; (2) raid the player's best target when the player has ≤ 1 free gang member and the rival can reach ≥ 60% (hiring allowed within its reserve); (3) otherwise keep its war chest per D8. "Best target" = biggest gap swing after Trust cost. 🧪 whether the rival raids Villages, and a Trust floor (e.g. never below 40).

## Success test (from the kickoff brief)
~1–2 fights per game · no single fight style dominates · first mover 47–53% (varied habits) · first game ≤ 40–45 min · police raids not constant.
