# Ninkyō 任俠 — Stage 2 Rule Decisions v2 (Raid v1, after the fight sims)
*Nov 10, 2026 · decided by Tata · replaces v1 (kept unchanged as history) · evidence: `Simulations/Ninkyo_Sim_Report_v11_2026-11-10.md` + `v11.1` · goes into Numbers v13 and GDD v3.0*

**Status:** all rules and values decided. Stage 1 economy numbers stay frozen (head start ¥11,150 still passes: 50.5%).

**What changed from v1:** free gang members defend at **1.5** (was 0.75) · **rising Suspicion** for repeat attackers (new, chosen instead of a cooldown) · the rival's fight rules tuned · all 🧪 values set · detail rules confirmed.

---

## Core fight rules
- Only **free** gang members fight. **1 fight per month per family.** No fights in months 1–2 (first fight month 3).
- **Defense** = target's staff/guards (stall 1 · restaurant 1 · bar 2 · venue 3 · den 4 · Village 1 · Shops 2) **+ 1.5 × the defender's free gang members**.
- **Win chance** = A² ÷ (A² + (1.35 × Defense)²), shown before confirming as "Win chance now: X%".
- **Cost:** ¥200 per fighter, paid when ordering (refunded if cancelled).

## Decisions

| # | Topic | Decision |
|---|---|---|
| D1 | **Raid targets** | Open (staffed) businesses, Village blocks and Shops blocks. Not: HQ (future), Empty spaces, businesses under construction or waiting for staff, blocks closed by a raid, Village/Shops blocks without their guard. |
| D1a | **Harming the town** | Raiding a **Village: −10 Trust extra** for the attacker. Shops: no extra. Pillar 3 becomes *"you can hurt the town, but the town remembers."* (Sims: Village/Shops raids are almost never worth it; that's intended.) |
| D2 | **Defense** | Staff/guards + **1.5** × the defender's free gang members. *Why 1.5:* free gang members are the ones who rush to help; it makes a small war chest a real deterrent (1 free member = +1.5 Defense for ¥100 a month). |
| D3 | **Losses (no injuries)** | Lost for good, shown as "lost". Attacker wins: 20% of fighters / 50% of defenders. Attacker loses: 50% / 20%. Round to nearest (0.5 up). Defenders = target's staff/guards + the defender's free gang members. A lost member's salary stops from next month. |
| D3a | **Who is lost first** | The defender's **free gang members first**, then the target block's staff/guards. A business that loses staff shows "Ready · needs N"; a Village/Shops block that loses its guard earns nothing until guarded again. |
| D4 | **A won raid** | The target **closes for the next 2 paydays**, reopens at the start of month N+3. While closed: no income, Suspicion or monthly Trust, no special effect (Village −1 Suspicion / Shops +5%), can't be raided by the police or the other family. Still counts in Net Worth. |
| D4a | **Sell / convert a closed business** | Allowed. Converting ends the closure. |
| D5 | **Loot** | The attacker gets the **target's line from this month's payday** (business income / Village fee / Shops rent, after Trust). The defender's cash is not touched. |
| D6 | **Fights next to a Village** | **−2 Trust extra** for the attacker when a business/Shops target shares a side with any Village block. |
| D7 | **Pulling guards to fight** | No (Stage 2 v1). |
| D8 | **Rival war chest** | Rival matches the player's **lowest free count over the last 2 months**, up to 5, **never below 1 from month 3**. It may dismiss free gang members above that and may hire fighters for a raid if its 2-month reserve holds. |
| D9 | **Takeover** | Out of Stage 2 v1. Later starting point: free gang members defend all your land at 1.5, incl. Empty spaces. |
| D10 | **Police** | Fight Suspicion is added at month-order step 5, **no ×1.5 watched multiplier**. Defender: **+5**. Attacker: see D13. |
| D11 | **Timing & secrecy** | Orders are secret until Street Life. Defense is counted when the fight resolves. |
| D12 | **Target changed** | Not a valid target when the fight resolves → **cancelled, no cost** (¥ refunded, no Suspicion or Trust, doesn't count for D13). |
| **D13** | **Rising Suspicion (new)** | **The attacker's Suspicion is +20 for its first fight, +10 more for each fight it started before** (+20, +30, +40, …), won or lost, for the whole game. Shown before confirming ("This raid: +30 Suspicion"). Chosen instead of a cooldown so families keep full freedom: repeat raids are allowed, just more expensive. Bribes are the way to keep fighting at a price. |
| D14 | **Same-month fights** | The first mover's fight resolves first. Gang members lost in it can't fight or defend in the second. Fighters who attacked still defend at home. |

## Rival fight rules (in order)
1. **Strike back** if it was hit last month: raid your best target if it can reach a **≥ 50%** win chance.
2. **Raid** when you have **≤ 1 free gang member**, only if it can reach **≥ 60%**, only targets worth **≥ ¥8,000** to the gap (in practice an entertainment venue or gambling den), and only if the expected gain is **≥ 1.5× the cost** (fighters, hires, expected losses, Trust).
3. **War chest** per D8.
- Never raids Villages or Shops · never lets Trust fall below 40 · doesn't attack if its Suspicion (incl. D13) would be above 70 · hires fighters only if its 2-month reserve holds.

## Results (2,000 mirror games + 1,000 per player style, varied habits)
First mover **50.5%** · **3.0 fights per game** (1.5 per family; 88% of games have one) · a won raid moves the gap ~¥16,800 · player styles vs the rival **37–52%** (best: adaptive 51.9%) · police raids 0.39 per family (0.55 without fights) · bankruptcies 0%.

## Watch in the Stage 2 playtest
- A player who never keeps a free gang member gets raided ~2 times a game (wins ~44%). Lever: the rival raids only from month 6, or an Easy mode.
- Fewer fights in months 13–18 than without D13 (34% of fights). Lever: Suspicion step +5 instead of +10.
- Humans may time raids better than bots (Busy months, right after a den opens).
