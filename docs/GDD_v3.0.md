# NINKYŌ 任俠 — Game Design Doc v3.0
*v3.0 · Nov 10, 2026 · Stage 2 fights designed and simulated: Raid v1*
*Status: Stage 1 finished and playtested (R3, `3c025ae`, 301 tests). Stage 2 rules decided and simulated; to be built as milestones S1–S3, then playtested · Balance (design sims, v13 data, varied habits, 2,000 games): first mover wins 50.5% with fights (48.9% without), ~3 fights per game, player fight styles vs the rival 37–52%*
*Builds on v2.4. Earlier versions (v1–v2.4) are kept unchanged. Numbers live in **Ninkyo_Numbers_v13_2026-11-10.xlsx** → `data/game-data.json` (v13, new `fights` section). Evidence: `Simulations/Ninkyo_Sim_Report_v11_2026-11-10.md`, `…v11.1…`, decisions in `Design/Ninkyo_Stage2_Rule_Decisions_v2_2026-11-10.md`, and §18.*

> **What changed in v3.0 (from v2.4): Stage 2 fights, Raid v1**
> - **Raid targets:** open businesses, **Village and Shops blocks** (harming the town costs Trust). Pillar 3 is now *"you can hurt the town, but the town remembers"* (§2, §11)
> - **Defense = staff/guards + 1.5 × the defender's free gang members** (was 0.75): a small war chest really deters raids (§11.2)
> - **No injuries:** gang members hurt in a fight are **lost for good** (free ones first) (§11.3)
> - **Rising Suspicion:** the attacker gets +20 for its first fight, +10 more for each fight it started before (+20, +30, +40…). Chosen instead of a cooldown, so families keep full freedom (§11.3)
> - **A won raid** closes the target for the next 2 paydays and loots its line from this month's payday; the defender's cash isn't touched (§11.4)
> - **Orders are secret** until Street Life; Defense counts when the fight resolves; a fight whose target is gone is cancelled at no cost (§11.1)
> - **Rival fights:** strikes back; raids only big targets when you have ≤ 1 free gang member; keeps a war chest (your lowest free count over 2 months, up to 5, never below 1) and **may dismiss** above it (§10)
> - Stage 1 economy unchanged; head start ¥11,150 still fair (50.5% with fights)

> **What changed in v2.4 (from v2.3)** *(kept for reference)*
> - **Village and Shops prices rise 3% per block bought** (Empty spaces stay at 9%). Late in v2.3 a Village cost ~¥11,900 for ~¥260–420 a month and a Shops block ~¥31,600: nobody had a reason to buy them (§6.1)
> - **Village effect:** each Village block you own gives **−1 Suspicion per month** ("the townspeople cover for you")
> - **Shops effect:** each Shops block you own gives **+5% income to all your businesses** ("the shopping street brings customers"); both = +10%
> - Head start unchanged (¥11,150). Sheet sims: Honest ¥197,245 (no raid), Greedy ¥178,294 (1 raid, month 16)
> - **Correction:** Empty spaces run out around **month 11–12** (they already did in v2.2/v2.3); the old "town full ~month 16" counted unwanted Village/Shops blocks (§18)

> **What changed in v2.3 (from v2.2)** *(kept for reference)*
> - **Three selling fixes** (found by Claude Code while building R2, approved Nov 9): a block sold in the month it was bought returns its price − 3%; after selling land you can't buy land that month; a business started this month can't be sold until next month (§6.5)
> - **Rival convert minimum: 4 months** (was 3), the same as for new builds. The v10 simulation actually tested 4 (§10)
> - The game engine's own balance report now matches the design sims exactly (§18)
> - Rival timing wording made consistent (the rival acts before Street Life when it moves second)

> **What changed in v2.2 (from v2.1)** *(kept for reference)*
> - **18 months** (was 12), so long investments (venues, gambling dens, converting) can pay back. A first game takes ~35–40 min (§4)
> - **Sell land:** sell an Empty space you own, with or without a business, at today's price − 3% agent fee. A sale lowers land prices by exactly what one purchase raised them (§6.5)
> - **Convert a business:** change it into another type for the new build cost + 25% of the old one, 1 month of demolition, then the normal build time (§6.6)
> - **No guard on empty land:** an Empty space needs no gang member while empty or under construction (§6.1)
> - **Staff on opening:** businesses are built without staff and only open once staffed (§6.7)
> - **Net Worth counts Empty spaces at sale value**, not at the price paid (§8). This closes a last-month sell-off exploit
> - **Numbers:** start cash ¥12,000 · first mover ¥11,150 · Empty space ¥1,500 · land boom 9% · gambling den ¥10,000 and +12 Suspicion a month
> - **Rival:** fees High at Trust 95 / Low at 80 · no business that can't earn 4 months · converts when it can earn 2× · staffs first · never sells (§10)
> - **Balance is now measured with "varied habits"** (each bot's cash reserve and bribe threshold vary a little per game). With identical bots the head start has a cliff (§18)
> - The sheet's Honest/Greedy sims now run 18 months and **apply police raids** like the game

---

## Decisions Log
| Decision | Choice |
|---|---|
| Game title | **Ninkyō 任俠** |
| Townspeople meter name | **Trust** |
| Police meter name | **Suspicion** (was Heat) |
| Gang member pay | Called **Salaries** (was upkeep) |
| Names | **Village** (was Homes) · **Empty space** (was Lot) · **Gang members** (was Members) |
| Game mode | Single-player, **turn-based** |
| Game length | **18 months** (v2.2, was 12) |
| Win condition | Higher **Net Worth** than the rival after 18 months |
| Currency | **¥**, simple game numbers (not historically calibrated) |
| Fair start | **Identical starting values** for both families. The town is **random but shared**, and no rule depends on distance from your HQ |
| Map | **Random every game:** 1 station, 1 shrine, 1 police box, 2 HQs, 10 village blocks, 2 shop blocks, 3 scenery blocks, 20 empty spaces |
| Taking a block | **Buy the land** (price per block) **+ enough gang members to guard it**. Empty spaces need **no guard** while empty or under construction (v2.2) |
| Gang members | **Employees:** recruit cost + monthly salary. Shown as **working / total**; the rest are **free** |
| Staffing | **On opening** (v2.2): a business hires its gang members when it opens, not when building starts |
| Selling land | **Yes, Empty spaces only** (v2.2): today's price − 3% agent fee; a business on it is lost; a sale undoes one purchase's land boom. The rival never sells. v2.3: sold in the month bought = price paid − 3%; no buying land after a sale that month; a business started this month can be sold from next month |
| Converting a business | **Yes** (v2.2): new build cost + 25% of the old build cost, 1 month of demolition, then normal build time |
| Net Worth of Empty spaces | **Sale value** (today's price − agent fee), not book value (v2.2) |
| Bribes | **Stage 1**, available to both families, each bribe costs more |
| Risk vs reward | Bigger investment (money, gang members, build time, Suspicion, Trust) → bigger income |
| Trust effect | Trust changes **all income**: 100 = +20%, 50 = normal, 0 = −20% *(adopted, confirm in playtest)* |
| Customer flow | **Animation only.** Income uses **one random demand roll for the whole town each month**, shared by both families; each business type keeps its own swing size |
| Protection fees | **¥ vs Trust only** (no household growth) |
| Random demand timing | **Shown at the start of each month** (Street Report) |
| Seasons / calendar | **None** in MVP |
| Rival personality | **Generic** rule-based rival in MVP |
| Cash timing | **Payday at the start of the month.** Spend only cash in hand. Anything that earns this month pays the moment you get it |
| Letting gang members go | **Dismiss** free gang members: this month's salary back, recruit cost not refunded. The rival never dismisses in Stage 1; from Stage 2 it dismisses free gang members above its war chest |
| Rival actions per month | **No limit** (same as the player); kept as a difficulty knob, set to 99 |
| Turn order | **Coin flip** at the start; the winner moves first every month and starts with **¥11,150** (the other family ¥12,000) |
| Land boom | Every block bought (by either family) raises the price of remaining free blocks: Empty spaces **9%** (v2.2, was 5%), Village and Shops **3%** (v2.4); every sale undoes one rise |
| Village and Shops effects | **Village:** −1 Suspicion per block per month · **Shops:** +5% income for all your businesses per block (v2.4) |
| Balance check | **Varied-habits mirror matches** (v2.2): first mover must win 47–53% |
| Kobun (gang members) | **No names or personalities** in MVP |
| Visibility | Rival's **gang members (working / total), guards per block, businesses and Net Worth are visible.** Rival **cash is hidden** |
| Fights | **Free gang members only.** Stage 2 starts with **Raid** (v3.0); **Takeover** decided after the Raid playtest |
| Raid targets (v3.0) | Open businesses, **Village and Shops blocks** (extra Trust cost). Not HQ or Empty spaces |
| Fight defense (v3.0) | Staff/guards + **1.5 ×** the defender's free gang members |
| Fight losses (v3.0) | **Lost for good**, no injuries; the defender's free gang members are lost first |
| Repeat fights (v3.0) | **Rising Suspicion** (+20, +30, +40…), no cooldown: full freedom at a rising price |
| Fight orders (v3.0) | **Secret** until Street Life; cancelled at no cost if the target is gone |
| Pulling guards to fight | **No** (Stage 2 v1) |
| Build stages | **Stage 1** = first playable build · **Stage 2** = fights + depth · **Stage 3** = art, sound, polish (see §17) |
| Visual direction | 2D city, Japanese Showa-era style (details later) |

---

## 1. One-liner
**You are the boss of a yakuza family in Showa-era Japan. Run your district and become wealthier than the rival family within a year and a half, without making the townspeople suffer.**

A single-player, turn-based management strategy game. A first game takes about 35–40 minutes (an experienced player: ~9). Low reading: played through the map and numbers.

## 2. Design Pillars
1. **Run the district.** The map is the game board; where things are placed matters.
2. **Race the rival.** Their wealth and strength are always visible, like a race.
3. **Ninkyō 任俠.** You can be gray, but the townspeople are your foundation. **You can hurt the town, but the town remembers** (v3.0: raiding a Village costs a lot of Trust).

**Target feelings:** curious · clever · powerful

## 3. Setting
- Fictional district **Hanabishi-chō (花菱町)** in a fictional port city, with a train station at its center.
- Inspired by the **Showa era** during Japan's early economic growth (roughly 1950s–60s).
- All gangs are **fictional**. No real organizations are referenced.
- ⚠️ Historical details need more research, but the game does not need to be historically exact.

## 4. Session Structure
- **1 game = 18 months** · ~2 min per month for a first-time player · ~35–40 min total (first game target: **40 minutes or less**)
- **Turn-based.** The player ends each month manually.
- **Coin flip at the start** decides who moves first for the whole game. The first mover gets first pick of free blocks every month but **starts with ¥11,150** instead of ¥12,000. When the rival moves first, its moves for the month happen before your planning and appear in the Street Report ("Rival this month"). When the rival moves second, it acts after you press End month and **before Street Life**, so its new businesses appear in the animation.
- **Coin-flip screen** shows only **starting** amounts ("You start with ¥11,150; the rival starts with ¥12,000") and the line "Going first costs ¥850 to keep the game fair." It never shows the rival's current cash.

**Each month has 4 phases:**
1. **Payday + Street Report + Plan.** Payday happens first (income in, salaries out). Then see this month's town demand (Slow / Normal / Busy, same for every business and both families), your Suspicion and Trust, how far land prices have risen, and which businesses are **ready to open** (need staff). Then buy or **sell** blocks, recruit, dismiss or **staff**, build or **convert** businesses, set protection fees, bribe, and (Stage 2) **order a secret fight** (§11).
2. **Street Life** (~5–10 sec animation). **Fights resolve first** (the first mover's first: a short fight moment on the target block, then the result), then customer dots walk into shops. Income numbers float up.
3. **Event.** The rival's move / the police / a deal. (One card, max 2 lines.)
4. **Report.** Monthly income summary + your Net Worth and strength vs. the rival's.

## 5. City Map — Hanabishi-chō (8×5, random every game)

**Every game builds a new random town** with the same ingredients:

| Ingredient | Count | Can take? | Can build? | Price ¥ | Gang members to guard | Role |
|---|---|---|---|---|---|---|
| 🏠 **Village** | 10 (each family starts with 2) | Yes | No | 1,500 (+3% per block bought) | 1 | Protection fees · **−1 Suspicion/month** |
| 🛍 **Shops** | 2 | Yes | No | 4,000 (+3% per block bought) | 2 | Shop rent · **+5% income for all your businesses** |
| ⬜ **Empty spaces** | 20 | Yes | Yes | **1,500** (+9% per block bought) | **0** (a business brings its own staff) | Build a business · can be sold |
| **HQ** | 2 (one per family) | Start-owned | — | worth 5,000 | 2 | Losing it = defeat |
| 🚉 **Station** | 1 | No | — | — | — | Empty spaces next to it give **×1.3 income** |
| ⛩ **Shrine** | 1 | No | — | — | — | Empty spaces next to it give **×1.3 income** |
| 🚓 **Police box** | 1 | No | — | — | — | Empty spaces within 1 block (incl. diagonal) are **watched** (Suspicion ×1.5) |
| Factory / Port / Offices | 1 each | No | — | — | — | Scenery (customer dots come from here) |

- **Bonus space** (next to the station or shrine, sharing a side): business income **+30%**, price **×1.5**.
- **Watched space** (within 1 block of the police box): price **×0.7**, but businesses gain Suspicion **×1.5**. The ×1.5 applies **only to Suspicion going up**; a restaurant still calms −2.
- An empty space can be both a bonus space and watched.
- **Starting position:** each family gets its HQ + 2 Village blocks at random spots.
- **Generator guarantees:** at least **4 bonus spaces** per town, and the two HQs at least **2 blocks apart** (diagonal steps count as 1, so they can't touch, not even diagonally). Both are settings in the numbers sheet.

**Why random is still fair:** both families play on the same board, can buy any free block anywhere, and no rule depends on distance from the HQ. The only edge is **who buys first** each month (see §19).

## 6. Taking Blocks, Gang Members & Income

### 6.1 Taking a block
- Pay the **land price**, then assign the **guards** the block needs (Village 1, Shops 2, **Empty space 0** while empty or under construction).
- Owned land grows **2% per month** in book value (Village, Shops, HQ count at book value in Net Worth; Empty spaces count at sale value, §8).
- **Land boom:** every block bought by either family raises the price of every remaining free **Empty space by 9%** and every free **Village and Shops block by 3%** (v2.4; compounding: after 10 purchases a ¥1,500 Empty space costs about ¥3,551, a ¥1,500 Village about ¥2,016). **Every sale undoes one rise** at each zone's own rate (§6.5). *Why two rates:* Village and Shops income never changes, so at 9% they could never pay back late in the game. Starting blocks don't count. Tiles always show the current price; the Street Report shows how far prices have risen since month 1.
- **Cash and payday:** at the start of each month, **payday** adds this month's income and pays all salaries. You then spend from the cash you have: **every purchase must be covered by cash in hand**.
  - **One earning rule:** anything that earns this month pays the moment you get it. A Village or Shops block pays its fee or rent when bought; a business pays when it is **staffed and open** (a Street stall the moment it's built and staffed).
  - Payday is **recalculated at once** if you change the fee level, dismiss gang members, staff a business, or sell or convert one. Income already paid this month for a business you sell or convert is **kept**.
  - Changing the fee level is **refused** if it would take cash below ¥0 (only payday can do that).
  - **Only payday can take cash below ¥0** (e.g. a Slow month with too many salaries). Then the Street Report and the End month button (turns red) say: *"Payday left you at ¥-X. Dismiss free gang members, raise fees or sell land before ending the month, or you go bankrupt."* Still below ¥0 at End month = **Bankrupt**.
  - The money each month is exactly the same as in the numbers sheet; only the moment it moves is different. The sheet's scripted plans are affordable every month under this rule.
- A Village or Shops block only earns if it is fully guarded; a business only earns once staffed.
- **Not enough free gang members?** The move is refused ("Not enough free gang members"). Every button that needs gang members offers one-click **hire the missing ones**, adding ¥400 per hire (¥300 recruit + first ¥100 salary) and checking you can afford the total.
- A business's gang members **include** the block's guard (a bar needs 2 in total, not 2 + 1).

### 6.2 Gang members (like employees)
- **Recruit:** ¥300 one-time · **Salary:** ¥100 per gang member per month, working or free. A new recruit pays the first salary when hired, so hiring costs **¥400 up front**.
- **Dismiss (Gang tab):** free gang members only (not guards or business staff). This month's salary comes back; the recruit cost doesn't. The rival never dismisses in Stage 1 (from Stage 2: above its war chest, §10).
- A business's gang members both **run it and guard its block**.
- **Free gang members** = gang members not guarding or running anything. They cost a salary but are the only ones who can fight or help defend (each counts **1.5** in Defense, §11.2). The screen shows **working / total** (e.g. 9/12 · 3 free).
- Gang members for a new business are hired **when it opens** (§6.7), not while it is being built.

### 6.3 Income sources
| Source | How | Notes |
|---|---|---|
| **Protection fees** | Own village blocks | One level for all your village blocks, **starting at Mid**: Low ¥250 (+1 Trust per block per month) · Mid ¥400 · High ¥600 (−1 Trust per block per month) · **each Village block also −1 Suspicion per month** (v2.4) |
| **Shop rent** | Own shop blocks | ¥900/mo per block · halved while Suspicion > 70 · **each Shops block also +5% income for all your businesses** (v2.4) |
| **Real estate** | All owned land | Book value +2%/mo · Empty spaces rise with the land boom and can be sold (§6.5) |
| **Own businesses** | Build on owned empty spaces | See 6.4 |

### 6.4 Businesses (low risk → high risk)
| Business | Build ¥ | Opens after | Gang members (hired at opening) | Income ¥/mo | Suspicion/mo | Trust | Demand swing (Slow–Busy) |
|---|---|---|---|---|---|---|---|
| 🏮 Street stall | 500 | same month | 1 | 400 | 0 | +1 on build | ×0.90–1.10 |
| 🍜 Restaurant | 2,500 | 1 month | 1 | 900 | −2 | +2 on build, +1/mo | ×0.85–1.15 |
| 🍶 Bar | 4,000 | 1 month | 2 | 1,600 | +3 | 0 | ×0.75–1.30 |
| 🎭 Entertainment venue | 8,000 | 2 months | 3 | 3,600 | +7 | −3 on build | ×0.65–1.40 |
| 🎲 Gambling den (bakuto) | **10,000** | 2 months | 4 | 6,100 | **+12** | −8 on build, −1/mo | ×0.50–1.60 |

- **Bonus space bonus:** +30% income on empty spaces next to the station or shrine.
- Business value in Net Worth = **70% of build cost**.
- Payback, including land, staff and build time (normal space, expected demand): stall 7.7 · restaurant 6.4 · bar 5.3 · venue 5.1 · gambling den 4.2 months. Riskier businesses pay back faster; the real reward for risk is **income per block**, because there are only 20 empty spaces for both families.
- A gambling den alone reaches Suspicion 100 (a raid) around **month 15** without bribes or restaurants.

### 6.5 Selling land (v2.2)
- **What:** any Empty space you own, with or without a business. Not Village, Shops or HQ.
- **Price:** first the market drops (every free block's price ÷ 1.09, i.e. one purchase's rise is undone), then you get **this block's current price − 3% agent fee**.
- **A business on it is lost:** you get the land price only, its 70% value leaves Net Worth, and its guards and staff become free gang members (still paid; dismiss them if you want).
- Income already paid this month for that business is kept.
- Allowed in the month you bought it, but then you get **the price you paid − 3%** (v2.3). Selling pays once other blocks have been bought since you bought yours (+5.7% after one other purchase).
- **After you sell land, you can't buy land again that month** (v2.3). Building on land you already own is still allowed.
- **A business started this month (built or converted) can't be sold until next month** (v2.3). Empty land bought this month can still be sold.
- **The rival never sells.**
- *Why this design:* a fixed % drop smaller than the 9% rise let a buy-and-sell loop make money (sims, Nov 9). Undoing exactly one rise closes it when blocks are sold in the order bought.
- *Why the v2.3 fixes:* (1) buying expensive bonus spaces first and cheap watched spaces after, then selling the bonus spaces first, gained ¥238 per loop (¥1,679 with 4 + 4) and could repeat all month; (2) buy a bonus space, build a stall (income paid at once, +1 Trust), sell: +1 Trust for ¥47.50, and a cash profit at Trust 100. Fixes 1–2 close loop 1, fix 3 closes loop 2. What's left: buying cheap land just before selling an old block gets that sale ~¥150 more, once per block (ordinary speculation). The rival never sells, so balance is unchanged.

### 6.6 Converting a business (v2.2)
- **What:** change a business into any other type (up or down, e.g. stall → bar, or gambling den → restaurant to calm Suspicion).
- **Cost:** the **new** build cost + a demolition fee of **25% of the old build cost** (stall → bar: ¥4,000 + ¥125).
- **Time:** **1 month of demolition**, then the new business's normal build time; it opens once staffed (stall → bar opens 2 months later).
- The old business is lost (its 70% value leaves Net Worth; its staff become free). Income already paid this month for it is kept. Trust on build applies to the new business.
- The rival converts too (§10).
- *In the sims:* "never convert" wins 44–46% against the rival, and converting *instead of* buying land loses badly. Converting pays, but not automatically.

### 6.7 Staff on opening (v2.2)
- Building hires nobody. When a business is **ready to open** (its build time has passed), it needs its gang members.
- **Staff it** (Block panel, or the "ready to open" line in the Street Report): assign free gang members or hire the missing ones (¥400 each). It opens at once and pays this month's income.
- **Until it is staffed it earns nothing**, adds no Suspicion and no monthly Trust, and can't be raided. It still counts in Net Worth.
- A Street stall is staffed as part of building it (it opens the same month).
- The rival staffs its ready businesses first thing in its turn.

## 7. Customer Flow (animation + random demand)
- Each month the game rolls **one demand result for the whole town**: Slow / Normal / Busy (25% / 50% / 25%). It applies to **every business of both families** (e.g. "Busy month: everyone earns more").
- **Each business type keeps its own swing size** (table 6.4), so riskier businesses swing harder:

| Business | Slow month | Busy month |
|---|---|---|
| Street stall | ×0.90 | ×1.10 |
| Restaurant | ×0.85 | ×1.15 |
| Bar | ×0.75 | ×1.30 |
| Entertainment venue | ×0.65 | ×1.40 |
| Gambling den | ×0.50 | ×1.60 |

- The roll is **shown at the start of the month** in the Street Report, so players can delay spending in a Slow month.
- Monthly business income = base income × bonus (×1.3 next to station/shrine) × demand × Trust effect.
- Animation only: customers walk **along the streets** (never through buildings) from their source blocks into **open** businesses. **More income = more dots.** Income numbers float up. Skippable.
  - **Workers** from the Factory · **Sailors** from the Port · **Salarymen** from the Offices and Station · **Merchants** from the Station and Shrine. If a source isn't on the map, the nearest scenery block or Station stands in.
  - Shops blocks get a few dots too, so the shopping street looks alive (no effect on rent).
  - Stage 1 uses colored dots; Stage 3 replaces them with walking characters (§21).

## 8. Core Meters
| Meter | Meaning | Rules |
|---|---|---|
| 💰 **Cash** | Money for spending | Payday at the start of the month · purchases need cash in hand · below ¥0 at End month = bankrupt · **hidden from the rival** |
| 👑 **Net Worth** | Cash + land value + business value | **Decides the winner** · visible to both · **Empty spaces count at sale value** (today's price − 3%), so they rise with the land boom; Village, Shops and HQ at book value (+2%/month) |
| 🏮 **Trust** | How much townspeople trust you | Changes all income ±20% · 0 = loss |
| 🚨 **Suspicion** | Police attention | Cools 5/month · 100 = raid: lose your most suspicious open business, Suspicion resets to 50 |
| 👥 **Gang members** | Working / total, free | Visible to both · gang members lost in a fight are gone for good (v3.0) |

*Why sale value:* with book value, selling every block in the last month (even blocks with a cheap stall) jumped Net Worth far above book and won 84.5% of sim games. With sale value, selling never raises Net Worth by itself (that trick now wins 35.6%). Side effect: your Net Worth rises when **anyone** buys land (the Month Report explains it, §21).

## 9. Bribes (Stage 1, both families)
- First bribe ¥2,000, each later bribe **+50%** (2,000 → 3,000 → 4,500…).
- Each bribe removes **25 Suspicion**. Max 1 per month.
- *Stage 2 hidden rule:* frequent bribing may lead the police to sell information to the rival.

## 10. The Rival
- One rival family with the **same starting values and rules** as the player.
- Each month it first **staffs every business that is ready** (free, hiring as needed), then runs a priority list (Numbers sheet › Rival tab): bribe if Suspicion ≥ 70 → keep a cash reserve → build the best affordable business that can still **earn for at least 4 months** (skips gambling if Trust < 40) → buy free blocks → **convert** → adjust fees by Trust.
- **Fees:** High when Trust ≥ **95**, Low while Trust ≤ **80** (v2.2; was 70 / 30). In practice it builds Trust with Low fees first, then cashes in. *(With the old thresholds it sat at Mid fees all game, and over 18 months a Low-fees player beat it 70–77% of the time.)*
- **Converting:** only when no free block is affordable: it converts its lowest-earning ready business into the best affordable type that earns at least **2× as much** and can earn for at least **4 months** (counting demolition; v2.3, was 3), keeping its reserve. If that business has no good upgrade it tries the next-lowest.
- **No limit on actions per month.** After each action it re-reads the list from the top and keeps going while a rule applies and it can afford it. (A max-actions setting stays in the data as a difficulty knob: 99 = no limit; e.g. 2 could be an Easy mode later.)
- **What counts as an action:** buying a block, building, converting, bribing. Hiring (part of buy/build/staff) and changing fees are free.
- **Reserve:** 2 months of salaries. It only buys, builds or converts if its **cash in hand** stays at or above the reserve after the move and any hiring. A bribe only needs enough cash to pay for it.
- It follows the same payday and cash rules as the player and **never sells** land. In Stage 1 it never dismisses; from Stage 2 it dismisses free gang members above its war chest.
- **Which free block it buys:** empty spaces first (bonus, then normal, then watched), then Shops, then Village. Anywhere on the map.
- Raids and every other rule apply to the rival exactly as to the player.
- **Difficulty (later):** with a 1.5-month reserve the rival plays like a sensible human ("Hard"), but it is fragile (§18). Normal stays at 2 months.
- **Stage 2 fight behavior (v3.0, Numbers › Rival rows 29–32 and 48–55).** Checked at the start of its turn, after staffing and before its economy moves:
  1. **Strike back:** if you hit it last month, it raids your best target if it can reach a **≥ 50%** win chance.
  2. **Raid when you're weak:** if you have **≤ 1 free gang member**, it raids your best target if it can reach **≥ 60%**, the target is worth **≥ ¥8,000** to the gap (in practice an entertainment venue or gambling den), and the expected gain is **≥ 1.5× the cost** (fighters, hires, expected losses, Trust). It may hire fighters if its 2-month reserve holds.
  3. **War chest:** keeps free gang members equal to **your lowest free count over the last 2 months**, up to **5**, and **never below 1 from month 3**. It hires up to that (keeping its reserve) and, after its economy moves, **dismisses** free gang members above it.
  - It **never raids Villages or Shops**, never lets its Trust fall below **40** and doesn't attack if its Suspicion (incl. the rising step) would go above **70**.
  - *Why "your lowest over 2 months":* matching your current count let a player hire 5, make the rival match, and dismiss them the next month while the rival kept paying. Now you must hold them 2 months, and the rival lets its men go when you do (sims: that trick wins 39%).

## 11. Fights (Stage 2, Raid v1, v3.0)
*Decided Nov 10 (Rule Decisions v2) and simulated in the engine copy `Simulations/v11_sim` with the v2.4 economy (Sim Reports v11 and v11.1). Numbers: Numbers v13 › Settings › FIGHTS and V13 FIGHTS, Rival rows 29–32 and 48–55.*

### 11.1 Core rules
- **Only free gang members fight.** Staff and guards stay at their posts (no pulling guards to fight in Stage 2 v1). Every free gang member is a gang member you pay but who earns nothing: a war chest has a cost.
- **Visibility:** you always see the rival's total gang members, free gang members, guards on each block and Net Worth. Their cash is hidden.
- **1 fight per month per family. No fights in months 1–2.** No other limit: you may fight every month, but each fight you start costs more Suspicion (§11.3).
- **Ordering (planning phase):** pick a target block of the other family and how many free gang members to send (hire missing ones, ¥400 each). Pay **¥200 per fighter** now. The ordered fighters stay free (they still defend at home) but can't be used for other moves this month.
- **Secret:** the order is hidden until Street Life. The other family only sees your free gang members go up if you hire ("they're arming").
- **Win chance is shown before you confirm** ("Win chance now: 62%"). Defense is counted **when the fight resolves**, so it can change if the other family hires more free gang members later that month.
- **Cancelled:** if the target is no longer a valid target when the fight resolves (converted, sold, closed, raided by the police) or no fighters are left, the fight is **cancelled at no cost** (¥ refunded, no Suspicion or Trust; it doesn't count as a fight).
- **Both families fight in the same month:** the first mover's fight resolves first. Gang members lost in it can't fight or defend in the second.

**What can be raided:**

| Target | Guards (Defense base) | Can be raided? |
|---|---|---|
| Open (staffed) business | its staff: stall 1 · restaurant 1 · bar 2 · venue 3 · den 4 | Yes |
| Village block (guarded) | 1 | Yes, **−10 Trust extra** for the attacker |
| Shops block (guarded) | 2 | Yes |
| Business under construction or waiting for staff | — | No (nothing to steal) |
| Anything closed by a raid · Empty spaces · HQ | — | No (HQ assault is a future version) |

### 11.2 Win chance
```
Defense    = target's staff/guards + 1.5 × the defender's free gang members
Win chance = Attackers² ÷ (Attackers² + (1.35 × Defense)²)
```
*Examples: a bar (2 staff) whose family has 1 free gang member → Defense 3.5: 4 attackers 42%, 6 attackers 62%. A gambling den (4 staff) with 1 free → Defense 5.5: 10 attackers 64%. The same den with 0 free → Defense 4: 7 attackers 63%.*
- *Why 1.5 (was 0.75):* free gang members are the ones who rush to help, so they count more than staff serving customers. At 0.75 a family needed 3+ idle men from month 3 to deter raids, and that cost more than the raids it stopped. At 1.5, **1 free gang member (¥100 a month) adds 1.5 Defense**: deterrence is affordable.

### 11.3 Costs and losses
| | Attacker | Defender |
|---|---|---|
| Preparation | ¥200 per fighter (paid when ordering) | — |
| Suspicion | **+20 for its 1st fight, +30 for the 2nd, +40 for the 3rd…** | +5 |
| Trust | −4 · **−10 more if the target is a Village** · **−2 more if a business/Shops target is next to a Village** | — |
| Lost if attacker **wins** | 20% of fighters | 50% of defenders |
| Lost if attacker **loses** | 50% of fighters | 20% of defenders |

- **Lost for good** (no injuries). Round to the nearest whole number (0.5 rounds up). *Defenders* = the target's staff/guards + the defender's free gang members.
- **The defender's free gang members are lost first,** then the target's staff/guards. A business that loses staff goes back to **"Ready · needs N"** (hire replacements to reopen); a Village/Shops block that loses its guard earns nothing until guarded again.
- A lost gang member's salary for this month stays paid; from next month it stops.
- **Rising Suspicion** counts every fight the family started this game (won or lost; cancelled ones don't count). No ×1.5 on watched spaces. Fight Suspicion and Trust are added at month end (steps 5–6).
- *Why rising Suspicion and not a cooldown:* a "wait 4 months" rule kept fights rare but took away freedom. Rising Suspicion lets you raid any month at a rising price, uses the existing police and bribe system, and cuts raid-spam the most (a raider with no defense: 7.0 → 4.9 fights a game).

### 11.4 What a won raid does (Raid 殴り込み)
- The target **closes for the next 2 paydays** and reopens at the start of month N+3 (raid in month 6 → closed in months 7 and 8, open again in month 9).
- **While closed:** no income, no Suspicion, no monthly Trust, and no block effect (a Village stops its −1 Suspicion; a Shops block stops its +5% business income). It can't be raided by the police or the other family. It still counts in Net Worth. Its staff stay assigned (and paid).
- The owner may **sell or convert** a closed business. Converting ends the closure (demolition + build time replace it).
- **Loot:** the attacker receives the **target's line from this month's payday** (its business income incl. demand and bonuses, the Village fee, or the Shops rent; after the Trust effect). The defender's cash is not touched: their loss is the 2 closed months. *Raid in a Busy month = bigger loot.*
- The map doesn't change.
- **Size of a big moment (sims):** a won raid moves the Net Worth gap by ~¥16,800 on average (loot ~¥6,100 + two closed months), and ~4.6 gang members are lost per fight.
- **Takeover** (win the block) is **not in Stage 2 v1**. Starting point for later: free gang members defend all your land at 1.5, including Empty spaces, so unguarded land isn't free.

### 11.5 Townspeople rule
- Raiding a **Village block** costs the attacker **−10 Trust extra**; any business or Shops target sharing a side with a Village block costs **−2 extra**.
- In the sims, Village and Shops raids are **almost never worth it** (a Village fee is ~¥400 a month). That is intended: you can hurt the town, but it's usually a bad deal.

### 11.6 Simulation result (Nov 10, v11_sim, v13 data, varied habits)
2,000 mirror games (rival vs rival) + 1,000 games per player style against the rival:

| Player style | Player wins | Fights / game |
|---|---|---|
| Mirror (first mover) | **50.5%** | 3.0 (1.5 per family; 88% of games have one) |
| Peaceful (never keeps a free gang member) | 43.7% | 2.0 (all by the rival) |
| Guarded (keeps 2 free, never attacks) | 46.9% | 0 |
| Raider (attacks, no free gang members) | 37.3% | 4.9 |
| Raider + 2 free | 44.4% | 2.3 |
| Adaptive (matches the rival, raids when it's weak) | 51.9% | 3.0 |
| Bait (holds 5 free to make the rival pay) | 39.3% | 0 |

- **No free gang members invites raids; raiding pays only if you also defend; reading the rival is best by a small margin.** No fixed style dominates.
- Almost all raids hit **entertainment venues and gambling dens**; stalls, restaurants and Villages are never worth it.
- **Police raids 0.39 per family** (0.55 without fights: raided businesses close and make no Suspicion). Bankruptcies 0%.
- Fights slow the land race: Empty spaces 90% owned ~month 13.5 (12.4 without fights).
- *History:* the Nov 6 results (v1.x economy, 0.75 defense, injuries) are no longer valid. With the rules as first written on the v2.4 economy the rival raided ~9 times a game.

## 12. Hidden Rules (for the player to discover)
- Low fees build Trust, and high Trust raises **all** income (up to +20%). Over 18 months this compounds: build Trust first, cash in later.
- Restaurants calm Suspicion; watched spaces are cheap but draw the police.
- Land booms whenever **anyone** buys; early land is worth more later, and selling turns that gain into cash (but every sale cools the market).
- Real estate makes you rich on paper, but cash can still run out.
- Villages quietly keep the police off your back (−1 Suspicion each per month), and the shopping street lifts every business you own (+5% per Shops block).
- A stall is a cheap way to hold and use a space now; converting it later costs a month of demolition plus the new build time.
- Gambling dens pay back fastest but draw raids; zero, one or two dens are all viable.
- A visible pile of free gang members deters raids; no free gang members invites them. Even **one** free gang member makes a big difference (1.5 Defense).
- Every fight you start makes the police look harder (+20, +30, +40…). A bribe buys you another raid.
- Raid in a Busy month: the loot is this month's real takings.
- Raiding the townspeople is possible, but they don't forget (−10 Trust).

## 13. 10-Second Hesitation Moments
- *"Open an entertainment venue in month 1? It uses almost all my cash and earns nothing for 2 months."*
- *"Raise fees to overtake the rival in the final month? Trust will drop to 15."*
- *"Build a gambling den on a watched space because it's cheap?"*
- *"Convert my stall into a bar? This block earns nothing for 2 months."*
- *"Sell D3 for ¥4,200 to afford the den now, or keep it while prices rise?"*
- *"My bar is ready but I only have ¥600. Staff it now, or wait a month?"*
- *"Grab the last Empty space, or the Shops block that lifts all my businesses?"*
- *"Raid their gambling den? 64% chance with 10 men, but if I lose, 5 of them are gone for good."*
- *"They just hired 6 men. Are they coming for my venue? Hire 2 more, or bet they won't attack?"*
- *"A third raid means +40 Suspicion. Bribe first, or wait?"*
- *"Their Village is guarded by one man. Easy loot, but −14 Trust…"*

## 14. Win / Lose
- **Win:** after 18 months, your Net Worth is higher than the rival's.
- **Early win (optional):** the rival goes bankrupt or loses its HQ.
- **Instant loss:** cash below ¥0 at End month (you are warned first) · Trust = 0 · you lose your HQ.
- **Suspicion 100:** police raid takes your most suspicious open business; Suspicion resets to 50.

### 14.1 Raid rules
- **Which business:** the one with the highest Suspicion per month, **including** the ×1.5 on watched spaces. Tie → the **most recently built** one is lost.
- **Only open (staffed) businesses** can be raided (they're the only ones making Suspicion); businesses under construction, waiting for staff, or **closed by a fight raid** (v3.0) are safe.
- **Timing:** at the end of the month, **after** that month's income is counted (step 5 of the month order).
- **What's left:** the block stays yours as an empty space (no guard needed); the business's gang members become free (still paid); its 70% value leaves Net Worth; it no longer counts toward that month's Trust.
- **Warning:** the screens warn when Suspicion reaches **80 or more**, so a raid never comes by surprise.
- Same rules for the rival.

## 15. Visual Direction (rough)
**2D top-down city in a Japanese Showa-era style.** Details to be defined later. Streets run between the blocks; in Stage 3 the customer dots become small walking characters (§21).

## 16. Out of Scope for MVP
Multiple eras · seasons/calendar · real-time · online multiplayer · AI-written dialogue · named gang members/personalities · rival personalities · customer preferences/distance rules · character animation

## 17. Build Roadmap (what "Stage 1 / 2 / 3" means)
| Stage | Goal | Includes |
|---|---|---|
| **1. Core loop** | Playable start to finish; fun from the numbers alone | Random 8×5 town, buying (and selling) blocks + guards, gang members (recruit/salary/staffing), 5 businesses with build time and converting, fees/rent/real estate, one town demand roll per month shown in Street Report, bonus and watched spaces, Suspicion, Trust income effect, bribes, generic rival, **18 months**, win/lose, simple customer-dot animation · placeholder visuals |
| **2. Fights + depth** | Hard decisions | Visible rival strength, free-gang member squads, **Raid** (v3.0: losses for good, rising Suspicion, Village/Shops targets), rival fight behavior · then **Takeover**, event cards, adjacency rules, upgrade cards (pick 1 of 3) |
| **3. Polish** | Beautiful and alive | Final Showa-style art, walking characters replacing the dots, smoother animation, sound, (optional) AI-written short dialogue, **2-player mode: a friend plays the rival family** |

**Each stage must be playtested and fun before moving to the next.** Stage 1 is finished and playtested (R3). Stage 2 is built as milestones **S1** (fight engine + tests), **S2** (rival fights + balance) and **S3** (screens), then playtested before Takeover or event cards.

## 18. Known Issues From Testing
**Stage 2 fights (v3.0, Nov 10):** full results in Sim Reports v11 and v11.1.
- **The rules as first written made fights constant:** ~9 per game, because a family with 0 free gang members is always open and a raid wins ~70%. Raids were roughly break-even for the attacker but made the game noisy.
- **A war chest was too expensive to deter** at 0.75 per free gang member (Guarded won 12–36%) → **1.5**.
- **The first mover won 59–67%** with a raid-happy rival: the second mover's extra ¥850 buys an entertainment venue in month 1, which became the first mover's favourite target. Fixed by response 1.5 and the rival keeping ≥ 1 free gang member; the head start stays ¥11,150 (50.5%).
- **Tested and not chosen:** a 4-month cooldown (2.4 fights, but no freedom; Tata's call), no limit (3.6 fights; a raider spams ~7 a game), rising Trust cost (3.3), "on alert" defense after being raided (3.4), closing for 1 month (raids stop paying), gentler losses 10/30% (more fights), stealing the Normal-demand amount (same balance as this month's payday).
- **Rule checks:** 1,205 sim fights checked for closure months, loot, loss rounding, Trust costs, no fights before month 3, no police raid on closed blocks: 0 problems. With fights off the engine equals v2.4 exactly (48.9%, plans 0.000%).
- **Watch in the playtest:** a player who never keeps a free gang member is raided ~2 times a game and wins ~44% (lever: rival raids only from month 6, or Easy mode) · fewer fights in months 13–18 with rising Suspicion (34% of fights; lever: step +5) · humans may time raids better than bots.

**Village and Shops (v2.4, Nov 9):**
- **Playtest (designer, after R2):** late in the game Village and Shops blocks were far too expensive for their income (Village ~¥11,900 for ~¥261/month; Shops ~¥31,600 for ~¥940/month) and nobody had a reason to buy them. Cause: the 9% land boom applied to them too, but their income is fixed.
- **Chosen: smaller boom (3%) + special effects.** Results (varied habits, 800 games): first mover 50.0%; Villages bought ~month 11.4 (was 13.3), Shops ~month 12.0 (was 15.6, some never); a player who never buys Village/Shops wins 26% (was 40%); police raids per family 0.54 (was 0.62). Rushing Village/Shops before Empty spaces still loses almost every game: Empty spaces stay first priority. Exported v12 data, 2,000 games: 48.9%.
- Tested and not chosen: smaller boom alone (52.8%, effects matter); no boom at all for Village/Shops + effects (never buying them wins only 20%: too mandatory).
- **Correction (Empty-space timing):** Empty spaces were already 90% owned by ~month 10.3 and all owned by ~month 11.4 in v2.3. The reported "town full ~month 16" counted overpriced Village/Shops blocks nobody wanted. With v2.4 Empty spaces run out at ~month 11.8 and the whole town is full at ~month 13. Months 13–18 are about converting, staffing, fees, bribes and selling. **Playtest question:** does that second half feel interesting? If not, tune Empty-space pacing as a separate step.
- **Exploit check (v12, with the R2 selling fixes):** 12,324 random one-month move sequences that end with the same holdings never gained cash.
- **The rival still plays safe:** a player keeping only 1 month of cash reserve wins 81% but goes bankrupt in 8% of games (74% / 9% in v2.3). Same open point as before (Hard mode later).
- Side effect worth knowing: buying any block (now also a cheap Village) raises the sale value of every Empty space, yours and the rival's, so it lifts both Net Worths.

**From the Nov 9 playtest and simulations (v2.2):**
- **Playtest feedback (designer):** a game took ~6 minutes for an experienced player; 12 months was too short for long investments (a gambling den was barely open before the end). Asked for selling land, converting businesses, no guard on empty land, staff on opening. All adopted, with the fixes below.
- **In v2.1 the rival never built a gambling den** (0.00 per game). With v2.2 each family builds ~0.8 (varied habits) and converts ~1.7 businesses.
- **The land boom % paces the game** (correlation +0.83 with the fill month): 9% → town 90% owned by ~month 14, full ~month 16 (in 86% of games).
- **Exploit 1 (fixed):** a sale drop smaller than the boom let buy-and-sell loops make money → a sale undoes exactly one rise (§6.5).
- **Exploit 2 (fixed):** book-value Net Worth made a last-month sell-off win 84.5% → Empty spaces at sale value (§8).
- **Rival fixes:** fee thresholds (95/80) and "no business that can't earn 4 months" (a player avoiding late builds won 63% before).
- **Gambling dens** were too weak over 18 months at ¥12,000 / +15 ("no dens" won 61–64%) → ¥10,000 / +12: no dens 52%, max 1 den 48%, max 2 dens 49%.
- **R2 (game engine, Nov 9):** the game's own `npm run balance` gives varied habits **50.0%**, town 90% owned month 13.9, full month 16.4 in 86% of games, 0.76 dens and 1.70 converts per family (identical bots ~32%, info only): the same as the design sims. With a convert minimum of 3 months (v2.2 data) it gave 50.9% and 2.29 converts (more late, near-pointless converts), so v2.3 uses 4. Claude Code also found two money loops in the v2.2 selling rules, fixed in v2.3 (§6.5); the design sims had only tried selling blocks of one type in order.
- **Head-start balance is a knife-edge with identical bots.** With v2.2 numbers, identical bots give 31% at ¥11,200 and 71% at ¥11,250: no setting is fair. With varied habits (each bot's reserve ±0.5 months and bribe threshold ±5 per game) the curve is smooth: **¥11,150 → 50.0%**. The varied-habits number is the pass/fail check; the identical-bot number is info only. (v2.1's ¥9,350 gives 51.2% with varied habits, so the old number was sound.)
- **The rival plays safe:** a player keeping only 1 month of cash reserve beat it 74% of the time, but went bankrupt in 9% of games. A Hard rival (1.5-month reserve) brings that to ~51%, but below a ¥10,900 head start 23–38% of games end in a bankruptcy. Normal stays at 2 months; Hard is a later option.
- **A slow buyer is no longer punished:** 1 block a month wins 47.5% (lost every game in v2.1).
- **Speculation is a tool, not a strategy:** holding empty land to sell later loses badly (an empty space earns nothing); selling to raise cash is neutral.
- **The sheet's sims are a solo economy check** (no rival, no coin flip, no land boom), now 18 months with police raids applied: Honest ¥178,523 (1 raid), Greedy ¥166,313 (2 raids). These are engine regression targets, not real-game expectations.

**Still open from v2.1 (re-check in the next playtest):**
- **An entertainment venue in month 1** was the strongest opener in v2.1. Watch whether every playtester does it.
- **Gambling-heavy plans are a high-risk bet.** If playtesters find them too swingy, soften the den's swing (×0.50–1.60 → ×0.60–1.50).
- **After any number change**, run `npm run balance` (varied habits) and re-tune the head start if the first mover's win rate leaves 47–53%.
- Fight results come from bots that play the economy worse than a good human; re-check after playtesting.

**History (v2.0–v2.1, kept for reference):** payday at the start of the month + Dismiss + payday warning fixed negative-looking cash and over-hiring (random player bankrupt in 14 of 100 games). Coin flip + cash handicap + land boom fixed an 82–87% first-mover advantage and a town full by month 8.

## 19. Open Questions
1. ~~Extra Trust cost for fights on village blocks~~ → v3.0: Village raid −10, next to a Village −2.
2. ~~Allow pulling guards off blocks to fight?~~ → v3.0: not in Stage 2 v1.
3. *(Playtest)* Do players understand payday, and notice the payday warning in time?
4. *(Playtest)* Do players leave free gang members idle, and do they find Dismiss?
5. *(Playtest)* Is the rival too strong for a first game? If so, use `maxActionsPerMonth` as an Easy mode.
6. *(Playtest, v2.2)* Do players notice "ready to open, needs staff", or do businesses sit unstaffed?
7. *(Playtest, v2.2)* Do players use selling and converting, and understand why Net Worth rises when anyone buys land?
8. *(Playtest, v2.2)* Is 18 months too long for a first game (target ≤ 40 min)? Does the second half stay interesting once the town is full (Empty spaces run out ~month 12)?
10. *(Playtest, v2.4)* Do players notice and value the Village (−1 Suspicion) and Shops (+5% business income) effects?
9. Stage 2: how does Takeover work on an unguarded empty space? (after the Raid playtest; starting point in §11.4)
11. *(Playtest, v3.0)* Are fights big moments, or noise? About 3 a game: too many, too few?
12. *(Playtest, v3.0)* Does a first-time player understand that one free gang member protects them? Is being raided twice a game harsh?
13. *(Playtest, v3.0)* Is rising Suspicion clear before confirming ("This raid: +30 Suspicion")? Do players bribe to keep fighting?
14. *(Playtest, v3.0)* Does anyone raid a Village, and does the Trust hit feel fair?
15. *(Playtest, v3.0)* Does the rival feel fair in fights (it strikes back, it raids only when you're weak)?

## 20. Parking Lot (ideas for after MVP)
- Takeover of village/shop blocks; HQ assault rules
- Scouting / hidden information
- Household growth on Low fees (removed from MVP)
- Customer preferences, distance and shop capacity (from v1.1)
- Alley blocks that only allow small businesses (removed in v1.6)
- Seasonal calendar (from v1.1)
- Fear meter alongside Trust
- Named gang members with loyalty, skill and ambition
- Rival personalities (hot-headed / cunning / rich but cowardly)
- Deal cards from politicians and the merchants' association; truces
- Multiple Showa eras with changing rules
- Difficulty levels: Easy (rival max actions), Hard (rival reserve 1.5 months)
- Selling Village and Shops blocks; selling to the rival family (a negotiated price)

## 21. Design-Phase Notes (for the Stage 3 art & UX pass)
- **Block panel:** show each business's facts (cost, earnings, gang members, opening time, suspicion) as **icons and meters, not sentences**.
- **Landmarks:** keep **"?" hover tips** (station, shrine: ×1.3 income next door; police box: ×1.5 suspicion within 1 block, cheaper spaces), styled as part of the art.
- **Bonuses** shown as a badge on the tile ("×1.3 income", "Suspicion ×1.5").
- **Confirm buttons** taller and easier to hit.
- Keep screen text short: e.g. "Suspicion 18" with no extra words; details live in tooltips and the Police tab.
- **Payday:** a short "payday" moment at the start of the month (coins in, salaries out) would make the cash rule obvious without text.
- **Ready to open (v2.2):** a tile badge ("Needs 2") on businesses waiting for staff, so they're impossible to miss.
- **Land boom (v2.2):** the Month Report line "Land boom: your empty spaces +¥X" explains Net Worth rising without any move of yours.
- **Customers become characters (replacing the dots):**
  - 4 types: **Workers, Sailors, Salarymen, Merchants**, each with a clear Showa-era silhouette (e.g. work clothes, sailor cap, suit and hat, kimono or apron with a bundle).
  - **Top-down** (slightly angled is fine), sized to the street width; they keep walking only along streets.
  - **Walk cycle of 4–8 frames** per direction; mirrored left/right is fine to save drawing.
  - Delivered as **transparent PNG sprite sheets at 2× size** (one row per direction), so they stay sharp on laptop screens.
  - The game logic doesn't change: only the drawing of each dot is swapped (`src/ui/animationSettings.ts` already names the 4 kinds and their sources).

## 22. Month Order (v3.0: Stage 1 + fights)
Money totals match the numbers sheet; only the moment money moves differs.
1. **Payday (start of month):** each family receives this month's income and pays all salaries.
   - Income = (village blocks × fee + shop blocks × rent [halved if last month's Suspicion > 70] + every **open (staffed)** business × demand × 1.3 on bonus spaces × (1 + 5% × Shops blocks owned)) × Trust effect from last month's Trust.
2. **Rival first?** If the rival moves first, it acts now (staffs ready businesses first; same payday and cash rules).
   **Street Report:** demand roll, the rival's moves (its fight order stays secret), Suspicion, Trust, land boom, turn order, **businesses ready to open**, and the payday warning if cash is below ¥0.
3. **Planning:** buy or sell blocks, build or convert, staff, recruit (¥300 + first salary), dismiss, set fees, bribe, **order a fight** (secret; ¥200 per fighter paid now; from month 3; 1 per month). Each purchase needs cash in hand. A block bought or a business staffed pays at once; fee changes, dismissals, staffing, sales and converts recalculate payday (income already paid for a sold or converted business is kept).
4. **End month.** The rival acts if it moves second, so its new businesses appear in the animation → **fights resolve** (first mover's first; §11) → Street Life animation. If cash is still below ¥0 at End month, the month still finishes (rival turn if second, Street Life, Month Report), then the **Bankrupt** screen appears.
5. **Suspicion:** last + open businesses (×1.5 on watched spaces, only when going up) − 1 per open Village block owned + **fight Suspicion** (attacker +20/+30/…, defender +5) − 5 cooling − 25 per bribe. At 100: raid (§14.1), then Suspicion → 50.
6. **Trust:** last + this month's build effects (incl. converts) + open businesses' monthly Trust + open village blocks × fee-level Trust − **fight Trust** (attacker).
7. **Land value:** book value × 1.02 + land bought this month (per block, so a sold block's book value can be removed); business value = 70% of build cost.
8. **Net Worth** = cash + book land (Village, Shops, HQ) + **Empty spaces at sale value** + business value → Month Report. Check losses: cash below ¥0 (Bankrupt), Trust 0, HQ lost. After month 18: End screen.

## 23. Screen Changes for v2.2 (for `docs/screens.md`)
- **Coin flip:** "You start with ¥11,150; the rival starts with ¥12,000" · "Going first costs ¥850 to keep the game fair."
- **Title:** "18 months · about 40 minutes · single player".
- **Street Report:** new line under the cards when anything is waiting: **"Ready to open: Bar on D2 (needs 2) · Staff ¥800"** with a button per business (or "Staff all"). Payday warning text adds "or sell land".
- **Top bar:** "Month N of 18".
- **Map tiles:** businesses waiting for staff show **"Ready · needs N"**; owned empty spaces show their **sale value** ("Sell ¥3,420").
- **Block panel, own Empty space (empty):** BUILD rows as before (no hires listed, except the stall), plus **Sell · ¥X** (shows "price − 3% fee" and "land prices drop back one step after a sale"; bought this month: "returns ¥X: price paid − 3%").
- **After a sale this month:** Buy buttons are disabled with "No buying land after a sale this month".
- **Block panel, own business:** what's there, plus **Staff** (when ready), **Convert to…** (five rows like BUILD, each showing new cost + demolition fee and the new opening month), and **Sell · ¥X (the business is lost)**; a business started this month shows "Can sell from next month".
- **Gang tab:** "Hired when a business opens" note; Dismiss unchanged.
- **Property tab:** list "Waiting for staff" separately.
- **Month Report:** new line **"Land boom: your empty spaces +¥X"** (sale-value change from boom and sales by anyone); "Sold" and "Converted" lines when used.
- **End screen:** Net Worth chart over 18 months.

**v2.4 additions:**
- **Block panel, Village:** an extra line "Also: −1 Suspicion a month"; **Shops:** "Also: +5% income for all your businesses". Prices show the 3% boom.
- **Map key / "?" tip** on Village and Shops tiles with the same one-liners.
- **Police tab** "Other ways to lower suspicion": add "own Village blocks (−1 each per month)".
- **Month Report:** the Suspicion card shows "−N villages" in its why-line; business income lines include the Shops bonus (e.g. "×1.05 shops").

**v3.0 additions (Stage 2 fights, milestone S3):**
- **Rival panel (always visible):** gang members working / total and **free**, Net Worth. Free gang members highlighted when they jump ("+5 this month").
- **Block panel, rival block (open business, guarded Village/Shops):** **Raid…** button → Fight panel. Closed/unstaffed blocks show why they can't be raided.
- **Fight panel:** target, its staff/guards + their free gang members = **Defense**; a fighter slider (hire missing, ¥400 each); **Win chance now: X%** (big, coloured); cost line "¥200 × N · Suspicion +30 (your 2nd fight) · Trust −4 (−2 next to a Village)"; if you win: "loot ~¥X, closed 2 months"; expected losses both sides; a note "Secret until Street Life · they may still hire".
- **Street Life:** a short fight moment on the target block, then a banner "Raid on D2: WON · loot ¥6,100 · bar closed until month 9 · you lost 1, they lost 3".
- **Month Report:** a Fight card (both families' fights, losses, loot, closures) and the Suspicion/Trust why-lines ("+30 raid", "−4 raid").
- **Map tiles:** closed blocks show a **"Closed · until month N"** badge; blocks that lost staff show "Ready · needs N".
- **Gang tab:** "Lost in fights" count this game; a hint "1 free gang member = +1.5 Defense on every block".
- **Police tab:** "Your fights this game: N · next fight +X Suspicion".
