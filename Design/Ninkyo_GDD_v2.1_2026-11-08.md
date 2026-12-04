# NINKYŌ 任俠 — Game Design Doc v2.1
*v2.1 · Nov 8, 2026 · wording fixes to match the build, no rule or number changes*
*Status: Stage 1 built (milestones M0–M9 done); playtests next · Balance: first mover wins 51.1%, town fills ~month 11.5 (1,000 games)*
*Builds on v2.0. Earlier versions (v1–v2.0) are kept unchanged. Numbers live in **Ninkyo_Numbers_v9_2026-11-08.xlsx** → `data/game-data.json`.*

> **What changed in v2.0 (from v1.9)**
> - **Payday at the start of the month:** this month's income comes in and salaries go out **before** you plan. You spend only the cash you have, so cash never shows negative from your own moves (§6.1)
> - **One earning rule:** anything that earns this month pays the moment you get it (a Village or Shops block when bought, a Street stall when built)
> - **Dismiss:** let free gang members go; this month's salary comes back, the recruit cost doesn't (§6.2)
> - **Payday warning:** if payday leaves you below ¥0, the Street Report and End month button warn you; still below ¥0 at End month = Bankrupt
> - **"Street stall"** replaces "Street stall / yatai" / "(tekiya)"
> - **No numbers changed.** Money totals per month are identical to v1.9; only *when* money moves changed. Balance unchanged (51.1%, month 11.5)
> - Written down from the build: coin-flip screen wording, Street Report extras, customers walk **along the streets** in 4 kinds, the month order as built (§22), and Stage 3 characters replacing the dots (§21)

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
| Win condition | Higher **Net Worth** than the rival after 12 months |
| Currency | **¥**, simple game numbers (not historically calibrated) |
| Fair start | **Identical starting values** for both families. The town is **random but shared**, and no rule depends on distance from your HQ |
| Map | **Random every game:** 1 station, 1 shrine, 1 police box, 2 HQs, 10 village blocks, 2 shop blocks, 3 scenery blocks, 20 empty spaces |
| Taking a block | **Buy the land** (price per block) **+ enough gang members to guard it** |
| Gang members | **Employees:** recruit cost + monthly salary. Shown as **working / total**; the rest are **free** |
| Bribes | **Stage 1**, available to both families, each bribe costs more |
| Risk vs reward | Bigger investment (money, gang members, build time, Suspicion, Trust) → bigger income |
| Trust effect | Trust changes **all income**: 100 = +20%, 50 = normal, 0 = −20% *(adopted, confirm in playtest)* |
| Customer flow | **Animation only.** Income uses **one random demand roll for the whole town each month**, shared by both families; each business type keeps its own swing size |
| Protection fees | **¥ vs Trust only** (no household growth) |
| Random demand timing | **Shown at the start of each month** (Street Report) |
| Seasons / calendar | **None** in MVP |
| Rival personality | **Generic** rule-based rival in MVP |
| Cash timing | **Payday at the start of the month.** Spend only cash in hand. Anything that earns this month pays the moment you get it |
| Letting gang members go | **Dismiss** free gang members: this month's salary back, recruit cost not refunded. The rival never dismisses |
| Rival actions per month | **No limit** (same as the player); kept as a difficulty knob, set to 99 |
| Turn order | **Coin flip** at the start; the winner moves first every month and starts with **¥9,350** (the other family ¥10,000) |
| Land boom | Every block bought (by either family) raises the price of all remaining free blocks by **5%** |
| Kobun (gang members) | **No names or personalities** in MVP |
| Visibility | Rival's **gang members (working / total), guards per block, businesses and Net Worth are visible.** Rival **cash is hidden** |
| Fights | **Free gang members only.** Build stage 2 starts with **Raid**; **Takeover** added after testing |
| Build stages | **Stage 1** = first playable build · **Stage 2** = fights + depth · **Stage 3** = art, sound, polish (see §17) |
| Visual direction | 2D city, Japanese Showa-era style (details later) |

---

## 1. One-liner
**You are the boss of a yakuza family in Showa-era Japan. Run your district and become wealthier than the rival family within one year, without making the townspeople suffer.**

A single-player, turn-based management strategy game. One session is about 25 minutes. Low reading: played through the map and numbers.

## 2. Design Pillars
1. **Run the district.** The map is the game board; where things are placed matters.
2. **Race the rival.** Their wealth and strength are always visible, like a race.
3. **Ninkyō 任俠.** You can be gray, but the townspeople are your foundation. Hurting them hurts you.

**Target feelings:** curious · clever · powerful

## 3. Setting
- Fictional district **Hanabishi-chō (花菱町)** in a fictional port city, with a train station at its center.
- Inspired by the **Showa era** during Japan's early economic growth (roughly 1950s–60s).
- All gangs are **fictional**. No real organizations are referenced.
- ⚠️ Historical details need more research, but the game does not need to be historically exact.

## 4. Session Structure
- **1 game = 12 months** · ~2 min per month · ~25 min total
- **Turn-based.** The player ends each month manually.
- **Coin flip at the start** decides who moves first for the whole game. The first mover gets first pick of free blocks every month but **starts with ¥9,350** instead of ¥10,000. When the rival moves first, its moves for the month happen before your planning and appear in the Street Report ("Rival this month"). When the rival moves second, it acts after you press End month and **before Street Life**, so its new businesses appear in the animation.
- **Coin-flip screen** shows only **starting** amounts ("You start with ¥9,350; the rival starts with ¥10,000") and the line "Going first costs ¥650 to keep the game fair." It never shows the rival's current cash.

**Each month has 4 phases:**
1. **Payday + Street Report + Plan** — Payday happens first (income in, salaries out). Then see this month's town demand (Slow / Normal / Busy, same for every business and both families), your Suspicion and Trust, and how far land prices have risen. Then buy blocks, recruit or dismiss gang members, build businesses, set protection fees, bribe, and (Stage 2) order a fight.
2. **Street Life** (~5–10 sec animation) — Fights resolve first, then customer dots walk into shops. Income numbers float up.
3. **Event** — The rival's move / the police / a deal. (One card, max 2 lines.)
4. **Report** — Monthly income summary + your Net Worth and strength vs. the rival's.

## 5. City Map — Hanabishi-chō (8×5, random every game)

**Every game builds a new random town** with the same ingredients:

| Ingredient | Count | Can take? | Can build? | Price ¥ | Gang members to guard | Role |
|---|---|---|---|---|---|---|
| 🏠 **Village** | 10 (each family starts with 2) | Yes | No | 1,500 | 1 | Protection fees |
| 🛍 **Shops** | 2 | Yes | No | 4,000 | 2 | Shop rent |
| ⬜ **Empty spaces** | 20 | Yes | Yes | 1,000 | 1 | Build a business |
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
- Pay the **land price**, then assign the **guards** the block needs.
- Owned land counts toward Net Worth and **grows 2% per month**.
- **Land boom:** every block bought by either family raises the price of **every remaining free block by 5%** (compounding: after 10 sales a ¥1,000 space costs about ¥1,629). Starting blocks don't count. Tiles always show the current price; the Street Report shows how far prices have risen since January.
- **Cash and payday:** at the start of each month, **payday** adds this month's income and pays all salaries. You then spend from the cash you have: **every purchase must be covered by cash in hand**.
  - **One earning rule:** anything that earns this month pays the moment you get it. A Village or Shops block pays its fee or rent when bought; a Street stall pays when built.
  - Payday is **recalculated at once** if you change the fee level or dismiss gang members.
  - Changing the fee level is **refused** if it would take cash below ¥0 (only payday can do that).
  - **Only payday can take cash below ¥0** (e.g. a Slow month with too many salaries). Then the Street Report and the End month button (turns red) say: *"Payday left you at ¥-X. Dismiss free gang members or raise fees before ending the month, or you go bankrupt."* Still below ¥0 at End month = **Bankrupt**.
  - The money each month is exactly the same as in the numbers sheet; only the moment it moves is different. The sheet's scripted plans are affordable every month under this rule.
- A block only earns if it is fully guarded.
- **Not enough free gang members?** The move is refused ("Not enough free gang members"). The Block panel offers one-click **buy + build + hire the missing ones**, adding ¥400 per hire (¥300 recruit + first ¥100 salary) and checking you can afford the total.
- A business's gang members **include** the block's guard (a bar needs 2 in total, not 2 + 1).

### 6.2 Gang members (like employees)
- **Recruit:** ¥300 one-time · **Salary:** ¥100 per gang member per month, working or free. A new recruit pays the first salary when hired, so hiring costs **¥400 up front**.
- **Dismiss (Gang tab):** free gang members only (not guards or business staff). This month's salary comes back; the recruit cost doesn't. The rival never dismisses.
- A business's gang members both **run it and guard its block**.
- **Free gang members** = gang members not guarding or running anything. They cost a salary but are the only ones who can fight or help defend. The screen shows **working / total** (e.g. 9/12 · 3 free).
- Gang members for a new business are hired (and paid) from the month construction starts.

### 6.3 Income sources
| Source | How | Notes |
|---|---|---|
| **Protection fees** | Own village blocks | One level for all your village blocks, **starting at Mid**: Low ¥250 (+1 Trust per block per month) · Mid ¥400 · High ¥600 (−1 Trust per block per month) |
| **Shop rent** | Own shop blocks | ¥900/mo per block · halved while Suspicion > 70 |
| **Real estate** | All owned land | +2%/mo in value · counts toward Net Worth |
| **Own businesses** | Build on owned empty spaces | See 6.4 |

### 6.4 Businesses (low risk → high risk)
| Business | Build ¥ | Opens after | Gang members | Income ¥/mo | Suspicion/mo | Trust | Demand swing (Slow–Busy) |
|---|---|---|---|---|---|---|---|
| 🏮 Street stall | 500 | same month | 1 | 400 | 0 | +1 on build | ×0.90–1.10 |
| 🍜 Restaurant | 2,500 | 1 month | 1 | 900 | −2 | +2 on build, +1/mo | ×0.85–1.15 |
| 🍶 Bar | 4,000 | 1 month | 2 | 1,600 | +3 | 0 | ×0.75–1.30 |
| 🎭 Entertainment venue | 8,000 | 2 months | 3 | 3,600 | +7 | −3 on build | ×0.65–1.40 |
| 🎲 Gambling den (bakuto) | 12,000 | 2 months | 4 | 6,100 | +15 | −8 on build, −1/mo | ×0.50–1.60 |

- **Bonus space bonus:** +30% income on empty spaces next to the station or shrine.
- Business value in Net Worth = **70% of build cost**.
- Every business pays back in **4.4–6 months**. The real reward for risk is **income per block**, because there are only 20 empty spaces for both families.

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
- Animation only: customers walk **along the streets** (never through buildings) from their source blocks into businesses. **More income = more dots.** Income numbers float up. Skippable.
  - **Workers** from the Factory · **Sailors** from the Port · **Salarymen** from the Offices and Station · **Merchants** from the Station and Shrine. If a source isn't on the map, the nearest scenery block or Station stands in.
  - Shops blocks get a few dots too, so the shopping street looks alive (no effect on rent).
  - Stage 1 uses colored dots; Stage 3 replaces them with walking characters (§21).

## 8. Core Meters
| Meter | Meaning | Rules |
|---|---|---|
| 💰 **Cash** | Money for spending | Payday at the start of the month · purchases need cash in hand · below ¥0 at End month = bankrupt · **hidden from the rival** |
| 👑 **Net Worth** | Cash + land value + business value | **Decides the winner** · visible to both |
| 🏮 **Trust** | How much townspeople trust you | Changes all income ±20% · 0 = loss |
| 🚨 **Suspicion** | Police attention | Cools 5/month · 100 = raid: lose your most suspicious business, Suspicion resets to 50 |
| 👥 **Gang members** | Working / total, free, injured | Visible to both · injured gang members still get a salary |

## 9. Bribes (Stage 1, both families)
- First bribe ¥2,000, each later bribe **+50%** (2,000 → 3,000 → 4,500…).
- Each bribe removes **25 Suspicion**. Max 1 per month.
- *Stage 2 hidden rule:* frequent bribing may lead the police to sell information to the rival.

## 10. The Rival
- One rival family with the **same starting values and rules** as the player.
- Each month it runs a priority list (Numbers sheet › Rival tab): bribe if Suspicion ≥ 70 → keep a cash reserve → build the best affordable business (skips gambling if Trust < 40) → buy free blocks → adjust fees by Trust.
- **No limit on actions per month.** After each action it re-reads the list from the top and keeps going while a rule applies and it can afford it. (A max-actions setting stays in the data as a difficulty knob: 99 = no limit; e.g. 2 could be an Easy mode later.)
- **What counts as an action:** buying a block, building, bribing. Hiring (part of buy/build) and changing fees are free.
- **Reserve:** 2 months of salaries. It only buys or builds if its **cash in hand** stays at or above the reserve after the move and any hiring. A bribe only needs enough cash to pay for it. (With payday first, cash in hand is the month-end cash, so its choices are the same as in v1.9.)
- It follows the same payday and cash rules as the player and **never dismisses** gang members.
- **Which free block it buys:** empty spaces first (bonus, then normal, then watched), then Shops, then Village. Anywhere on the map.
- Raids and every other rule apply to the rival exactly as to the player.
- **Stage 2 fight behavior:** keeps free gang members roughly equal to yours (up to 5), attacks only when its win chance is ≥ 60% and you have ≤ 1 free gang member, and strikes back within a month if hit.

## 11. Fights (Stage 2)

### 11.1 Core rules
- **Only free gang members fight.** Guards and business staff stay at their posts. Every free gang member is a gang member you pay but who earns nothing: a war chest has a cost.
- **Visibility:** you always see the rival's total gang members, free gang members, guards on each block and Net Worth. Their cash is hidden.
- **1 fight per month per family. No fights in months 1–2.**
- **Win chance is shown before you confirm.**

### 11.2 Win chance
```
Defense   = target block's guards + 75% of the defender's free gang members
Win chance = Attackers² ÷ (Attackers² + (1.35 × Defense)²)
```
*Example: a bar (2 guards) whose family has 2 free gang members → Defense 3.5. With 4 attackers: 42%. With 6 attackers: 62%.*

### 11.3 Costs and injuries
| | Attacker | Defender |
|---|---|---|
| Preparation | ¥200 per fighter | — |
| Suspicion | +20 | +5 |
| Trust | −4 | — |
| Injured if attacker **wins** | 20% of fighters | 50% of defenders |
| Injured if attacker **loses** | 50% of fighters | 20% of defenders |

Injured gang members are out for **2 months** and still paid. A block with injured guards earns less until they return.

### 11.4 Rewards
- **Raid 殴り込み (first):** the target business **closes for 2 months** and you **steal 1 month of its income**. The map doesn't change.
- **Takeover (after Raid is tested):** you win the block; the business on it is destroyed; you must guard the empty space. Needs a bigger margin (home advantage 1.5).

### 11.5 Townspeople rule
Fights on or next to village blocks cost **extra Trust** (value to be tested). The player still has **no command** to harm townspeople directly.

### 11.6 Simulation result (Nov 6, ~25,000 bot games)
- With weak defense, a family hoarding 7 fighters won 82–86% of games → defense rules added.
- With these rules, fixed styles beat each other in a circle: **Raider beats Peaceful (70–84%) · Guarded beats Raider (94%) · Peaceful beats Guarded (100%)**.
- A family that **reads the rival's visible strength and adapts** beat every fixed style (63–85% head-to-head).
- Fights stay rare (~1–2 per game), so each one is a big moment.

## 12. Hidden Rules (for the player to discover)
- Low fees build Trust, and high Trust raises **all** income (up to +20%).
- Restaurants calm Suspicion; watched spaces are cheap but draw the police.
- Real estate makes you rich on paper, but cash can still run out.
- The best number of gambling dens is 1–2; a third usually costs more in Suspicion, Trust and bribes than it earns.
- A visible pile of free gang members deters raids; no free gang members invites them.

## 13. 10-Second Hesitation Moments
- *"Open an entertainment venue in month 1? It uses almost all my cash and earns nothing for 2 months."*
- *"Raise fees to overtake the rival in the final month? Trust will drop to 15."*
- *"Build a gambling den on a watched space because it's cheap?"*
- *"Raid their bar? 62% chance, but if I lose, 3 of my men are out for 2 months."*
- *"They have 5 free men and I have 1. Hire more, or bet they won't attack?"*

## 14. Win / Lose
- **Win:** after 12 months, your Net Worth is higher than the rival's.
- **Early win (optional):** the rival goes bankrupt or loses its HQ.
- **Instant loss:** cash below ¥0 at End month (you are warned first) · Trust = 0 · you lose your HQ.
- **Suspicion 100:** police raid takes your most suspicious business; Suspicion resets to 50.

### 14.1 Raid rules
- **Which business:** the one with the highest Suspicion per month, **including** the ×1.5 on watched spaces. Tie → the **most recently built** one is lost.
- **Only open businesses** can be raided (they're the only ones making Suspicion); businesses under construction are safe.
- **Timing:** at the end of the month, **after** that month's income is counted (step 5 of the month order).
- **What's left:** the block stays yours as an empty space with 1 guard; the business's other gang members become free (still paid); its 70% value leaves Net Worth; it no longer counts toward that month's Trust.
- **Warning:** the screens warn when Suspicion reaches **80 or more**, so a raid never comes by surprise.
- Same rules for the rival.

## 15. Visual Direction (rough)
**2D top-down city in a Japanese Showa-era style.** Details to be defined later. Streets run between the blocks; in Stage 3 the customer dots become small walking characters (§21).

## 16. Out of Scope for MVP
Multiple eras · seasons/calendar · real-time · online multiplayer · AI-written dialogue · named gang members/personalities · rival personalities · customer preferences/distance rules · character animation

## 17. Build Roadmap (what "Stage 1 / 2 / 3" means)
| Stage | Goal | Includes |
|---|---|---|
| **1. Core loop** | Playable start to finish; fun from the numbers alone | Random 8×5 town, buying blocks + guards, gang members (recruit/salary), 5 businesses with build time, fees/rent/real estate, one town demand roll per month shown in Street Report, bonus and watched spaces, Suspicion, Trust income effect, bribes, generic rival, 12 months, win/lose, simple customer-dot animation · placeholder visuals |
| **2. Fights + depth** | Hard decisions | Visible rival strength, free-gang member squads, **Raid**, injuries, rival fight behavior · then **Takeover**, event cards, adjacency rules, upgrade cards (pick 1 of 3) |
| **3. Polish** | Beautiful and alive | Final Showa-style art, walking characters replacing the dots, smoother animation, sound, (optional) AI-written short dialogue, **2-player mode: a friend plays the rival family** |

**Each stage must be playtested and fun before moving to the next.**

## 18. Known Issues From Testing
- **Cash timing (fixed in v2.0):** with "spend ahead" planning, cash showed negative while planning, which looked like bankruptcy. In the M9 auto-play a random player also went bankrupt in 14 of 100 games by over-hiring with no way back. **Chosen: payday at the start of the month + Dismiss + payday warning.** Checked: scripted plans still match the sheet, balance unchanged (51.1%, month 11.5), 100 auto-play games with 0 problems.
- **Turn order and pacing (fixed in v1.9):** with no rules for them, the family moving first won 82–87% of mirror matches and the town filled by month 8. Tested: alternating first pick, a 2-buy limit, a 6-row map, and coin flip + cash handicap with and without a land boom. **Chosen: coin flip + ¥9,350 + 5% land boom** → first mover wins 52.4% in the design sims (±3% luck) and **51.1% in the game's `npm run balance`**, town fills ~month 11.5 (never fills in ~3% of games). Cost: both families end around ¥90k instead of ~¥100k.
- **The ¥9,350 head start is sensitive:** ¥50–100 moves the result several points. After **any** number change, run `npm run balance` in the game folder and re-tune if the first mover's win rate leaves ~47–53%.
- **The sheet's sims are a solo economy check** (no rival, no coin flip, no land boom). Their ¥93,627 / ¥79,735 are engine regression targets, not real-game expectations.
- **A slow buyer loses.** A player who buys one block a month loses to the rival every time; whether that's OK for new players is a playtest question (the rival's max-actions knob could become an Easy mode).
- **Balance re-checked without household growth (Nov 6):** best Honest plan ¥90k vs best Greedy ¥88k (2% gap). Fee Trust values unchanged.
- **Demand test (Nov 7, 20,000 games per model):**
  - Both families share the town roll, so luck mostly cancels out: the better strategy still wins.
  - The town roll makes outcomes swing more (Net Worth ±¥7k vs ±¥4–5k with separate rolls). One Slow month costs ~¥4k, one Busy month adds ~¥5k.
  - Players who spend all their cash get caught by Slow months: a fixed greedy plan dipped below ¥0 in 26% of games (11% with separate rolls). Because the roll is shown first, a player who delays spending in Slow months cut that to ~3%.
  - **Watch in playtests:** a gambling-heavy plan became a high-risk bet: in the plans the search found, it went bankrupt in ~37% of games but usually beat the honest plan when it survived. If playtesters find it too strong or too swingy, soften the gambling den's swing (×0.50–1.60 → ×0.60–1.50).
- **An entertainment venue in month 1 is the strongest opener.** With the town roll it is now genuinely risky (a Slow month 2 or 3 can bankrupt you). If every playtester does it, raise its cost or lower starting cash.
- Fight results come from bots that play the economy worse than a good human; re-check after playtesting.

## 19. Open Questions
1. Extra Trust cost for fights on village blocks: how much?
2. Allow pulling guards off blocks to fight (that block earns nothing and is undefended that month)?
3. *(Playtest)* Do players understand payday, and notice the payday warning in time?
4. *(Playtest)* Do players leave free gang members idle, and do they find Dismiss?
5. *(Playtest)* Is the rival too strong for a first game? If so, use `maxActionsPerMonth` as an Easy mode.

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

## 21. Design-Phase Notes (for the Stage 3 art & UX pass)
- **Block panel:** show each business's facts (cost, earnings, gang members, opening time, suspicion) as **icons and meters, not sentences**.
- **Landmarks:** keep **"?" hover tips** (station, shrine: ×1.3 income next door; police box: ×1.5 suspicion within 1 block, cheaper spaces), styled as part of the art.
- **Bonuses** shown as a badge on the tile ("×1.3 income", "Suspicion ×1.5").
- **Confirm buttons** taller and easier to hit.
- Keep screen text short: e.g. "Suspicion 18" with no extra words; details live in tooltips and the Police tab.
- **Payday:** a short "payday" moment at the start of the month (coins in, salaries out) would make the cash rule obvious without text.
- **Customers become characters (replacing the dots):**
  - 4 types: **Workers, Sailors, Salarymen, Merchants**, each with a clear Showa-era silhouette (e.g. work clothes, sailor cap, suit and hat, kimono or apron with a bundle).
  - **Top-down** (slightly angled is fine), sized to the street width; they keep walking only along streets.
  - **Walk cycle of 4–8 frames** per direction; mirrored left/right is fine to save drawing.
  - Delivered as **transparent PNG sprite sheets at 2× size** (one row per direction), so they stay sharp on laptop screens.
  - The game logic doesn't change: only the drawing of each dot is swapped (`src/ui/animationSettings.ts` already names the 4 kinds and their sources).

## 22. Month Order (as built in Stage 1)
Money totals match the numbers sheet; only the moment money moves differs.
1. **Payday (start of month):** each family receives this month's income and pays all salaries.
   - Income = (village blocks × fee + shop blocks × rent [halved if last month's Suspicion > 70] + every open business × demand × 1.3 on bonus spaces) × Trust effect from last month's Trust.
2. **Rival first?** If the rival moves first, it acts now (same payday and cash rules).
   **Street Report:** demand roll, the rival's moves, Suspicion, Trust, land boom, turn order, and the payday warning if cash is below ¥0.
3. **Planning:** buy blocks, build, recruit (¥300 + first salary), dismiss, set fees, bribe. Each purchase needs cash in hand. A block bought or a Street stall built pays at once; fee changes and dismissals recalculate payday.
4. **End month.** The rival acts if it moves second, so its new businesses appear in the animation → Street Life animation. If cash is still below ¥0 at End month, the month still finishes (rival turn if second, Street Life, Month Report), then the **Bankrupt** screen appears.
5. **Suspicion:** last + open businesses (×1.5 on watched spaces, only when going up) − 5 cooling − 25 per bribe. At 100: raid (§14.1), then Suspicion → 50.
6. **Trust:** last + this month's build effects + businesses' monthly Trust + village blocks × fee-level Trust.
7. **Land value** × 1.02 + land bought this month; business value = 70% of build cost.
8. **Net Worth** = cash + land value + business value → Month Report. Check losses: cash below ¥0 (Bankrupt), Trust 0, HQ lost. After month 12: End screen.
