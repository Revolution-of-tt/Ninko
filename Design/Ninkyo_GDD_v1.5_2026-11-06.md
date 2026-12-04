# NINKYŌ 任俠 — Game Design Doc v1.5
*Nov 6, 2026 · Status: MVP scope locked · Rules updated from the numbers sheet and fight simulation*
*Builds on v1.4. Earlier versions (v1–v1.4) are kept unchanged. Numbers live in **Ninkyo_Numbers_v2_2026-11-06.xlsx**.*

> **What changed from v1.4**
> - Map is now **mirrored left/right** so both families start fair (center landmarks are 2 blocks wide)
> - **Taking any block = buy the land + assign guards.** All owned land counts toward Net Worth
> - **Members are employees:** one-time recruit cost + monthly upkeep, paid even when idle
> - **Bribes move to Stage 1** for both families
> - **Build time:** bigger businesses take 1–2 months to open
> - **Risk = reward:** higher-income businesses cost more money, members, time, Heat and Trust, and swing harder with demand
> - **Trust now affects all income** (±20%)
> - **Fights defined** (Stage 2): spare members only, visible rival strength, Raid first, Takeover later
> - Currency set to **¥ (simple game numbers)**

---

## Decisions Log
| Decision | Choice |
|---|---|
| Game title | **Ninkyō 任俠** |
| Townspeople meter name | **Trust** |
| Game mode | Single-player, **turn-based** |
| Win condition | Higher **Net Worth** than the rival after 12 months |
| Currency | **¥**, simple game numbers (not historically calibrated) |
| Fair start | **Identical starting values** for both families + **mirrored map** |
| Taking a block | **Buy the land** (price per block) **+ enough members to guard it** |
| Members | **Employees:** recruit cost + monthly upkeep (cost of living) |
| Bribes | **Stage 1**, available to both families, each bribe costs more |
| Risk vs reward | Bigger investment (money, members, build time, Heat, Trust) → bigger income |
| Trust effect | Trust changes **all income**: 100 = +20%, 50 = normal, 0 = −20% *(adopted, confirm in playtest)* |
| Customer flow | **Animation only.** Income uses a **random** demand roll |
| Random demand timing | **Shown at the start of each month** (Street Report) |
| Seasons / calendar | **None** in MVP |
| Rival personality | **Generic** rule-based rival in MVP |
| Kobun (members) | **No names or personalities** in MVP |
| Visibility | Rival's **members (total + spare), guards per block, businesses and Net Worth are visible.** Rival **cash is hidden** |
| Fights | **Spare members only.** Stage 2 starts with **Raid**; **Takeover** added after testing |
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

**Each month has 4 phases:**
1. **Street Report + Plan** — See this month's demand roll for every business (Slow / Normal / Busy). Then buy blocks, recruit members, assign guards, build businesses, set protection fees, bribe, and (Stage 2) order a fight.
2. **Street Life** (~5–10 sec animation) — Fights resolve first, then customer dots walk into shops. Income numbers float up.
3. **Event** — The rival's move / the police / a deal. (One card, max 2 lines.)
4. **Report** — Monthly income summary + your Net Worth and strength vs. the rival's.

## 5. City Map — Hanabishi-chō (8×5, mirrored)

```
        A      B      C      D      E      F      G      H
 1   [FAC]  [ R ]  [LOT]  [SHR]  [SHR]  [LOT]  [ R ]  [PORT]
 2   [ R ]  [LOT]  [LOT]  [YOK]  [YOK]  [LOT]  [LOT]  [ R ]
 3   [HQ★]  [LOT]  [YOK]  [STN]  [STN]  [YOK]  [LOT]  [HQ✖]
 4   [ R ]  [LOT]  [LOT]  [SHO]  [SHO]  [LOT]  [LOT]  [ R ]
 5   [FAC]  [ R ]  [LOT]  [KOB]  [KOB]  [LOT]  [ R ]  [OFF]
       ◀ WEST family (A–D)              EAST family (E–H) ▶
```

| Code | Zone | Can take? | Can build? | Land ¥ | Guards | Role |
|---|---|---|---|---|---|---|
| **R** 🏠 | Residential | Yes | No | 1,500 | 1 | Protection fees |
| **SHO** 🛍 | Shopping street | Yes | No | 4,000 | 2 | Shop rent · contested center |
| **LOT** ⬜ | Empty lot | Yes | Yes | 1,000 | 1 | Build a business |
| **YOK** 🏮 | Yokochō alley | Yes | Yes (small only) | 2,000 | 1 | Stall, restaurant or bar · always foot traffic |
| **HQ** | Headquarters | Start-owned | — | worth 5,000 | 2 | Losing it = defeat |
| **STN** 🚉 / **SHR** ⛩ | Station / Shrine | No | — | — | — | Give foot traffic to neighbours |
| **KOB** 🚓 | Police box | No | — | — | — | Businesses within 1 block (incl. diagonal) gain Heat ×1.5 |
| **FAC / OFF / PORT** | Factories / offices / port | No | — | — | — | Visual only (customer sources) |

**Land price modifiers (buildable blocks only):** foot-traffic block ×1.5 · next to police box ×0.7 (cheaper, but more Heat).

**Each side has:** 2 free residential blocks, 7 lots, 2 alley blocks (9 buildable), 1 shop block, 3 foot-traffic blocks, 2 police-adjacent blocks. The center row (alleys, shop street) is where the families meet.

**Starting position (both families):** HQ + the 2 residential blocks next to it (A2/A4 and H2/H4).

## 6. Taking Blocks, Members & Income

### 6.1 Taking a block
- Pay the **land price**, then assign the **guards** the block needs.
- Owned land counts toward Net Worth and **grows 2% per month**.
- A block only earns if it is fully guarded.

### 6.2 Members (like employees)
- **Recruit:** ¥300 one-time · **Upkeep:** ¥100 per member per month, working or idle.
- A business's members both **run it and guard its block**.
- **Spare members** = members not guarding or running anything. They cost upkeep but are the only ones who can fight or help defend.
- Members for a new business are hired (and paid) from the month construction starts.

### 6.3 Income sources
| Source | How | Notes |
|---|---|---|
| **Protection fees** | Own residential blocks | Low ¥250 (+1 Trust/block/mo, households +4%/mo) · Mid ¥400 · High ¥600 (−1 Trust/block/mo, households −3%/mo) |
| **Shop rent** | Own shopping-street blocks | ¥900/mo per block · halved while Heat > 70 |
| **Real estate** | All owned land | +2%/mo in value · counts toward Net Worth |
| **Own businesses** | Build on owned lots | See 6.4 |

### 6.4 Businesses (low risk → high risk)
| Business | Build ¥ | Opens after | Members | Income ¥/mo | Heat/mo | Trust | Demand swing (Slow–Busy) |
|---|---|---|---|---|---|---|---|
| 🏮 Street stall (tekiya) | 500 | same month | 1 | 400 | 0 | +1 on build | ×0.90–1.10 |
| 🍜 Restaurant | 2,500 | 1 month | 1 | 900 | −2 | +2 on build, +1/mo | ×0.85–1.15 |
| 🍶 Bar | 4,000 | 1 month | 2 | 1,600 | +3 | 0 | ×0.75–1.30 |
| 🎭 Entertainment venue | 8,000 | 2 months | 3 | 3,600 | +7 | −3 on build | ×0.65–1.40 |
| 🎲 Gambling den (bakuto) | 12,000 | 2 months | 4 | 6,100 | +15 | −8 on build, −1/mo | ×0.50–1.60 |

- **Foot traffic bonus:** +30% income next to the station or shrine, or in an alley.
- Business value in Net Worth = **70% of build cost**.
- Every business pays back in **4.4–6 months**. The real reward for risk is **income per block**, because each side has only 9 buildable blocks.

## 7. Customer Flow (animation + random demand)
- Each month, every business rolls **Slow / Normal / Busy** (25% / 50% / 25%) using its own swing (table 6.4).
- The roll is **shown at the start of the month**. Businesses built that month count as Normal.
- Monthly business income = base income × traffic bonus × demand × Trust effect.
- Animation only: colored dots (workers, sailors, salarymen, merchants) walk from landmarks into shops. **More income = more dots.**

## 8. Core Meters
| Meter | Meaning | Rules |
|---|---|---|
| 💰 **Cash** | Money for spending | Below zero = bankrupt, instant loss · **hidden from the rival** |
| 👑 **Net Worth** | Cash + land value + business value | **Decides the winner** · visible to both |
| 🏮 **Trust** | How much townspeople trust you | Changes all income ±20% · 0 = loss |
| 🚨 **Heat** | Police attention | Cools 5/month · 100 = raid: lose highest-Heat business, Heat resets to 50 |
| 👥 **Members** | Total, spare and injured | Visible to both · injured members still cost upkeep |

## 9. Bribes (Stage 1, both families)
- First bribe ¥2,000, each later bribe **+50%** (2,000 → 3,000 → 4,500…).
- Each bribe removes **25 Heat**. Max 1 per month.
- *Stage 2 hidden rule:* frequent bribing may lead the police to sell information to the rival.

## 10. The Rival
- One rival family with the **same starting values and rules**.
- Each month it runs a priority list (Numbers sheet › Rival tab): bribe if Heat ≥ 70 → keep a cash reserve → build the best affordable business (skips gambling if Trust < 40) → buy free blocks → adjust fees by Trust.
- **Stage 2 fight behavior:** keeps spare members roughly equal to yours (up to 5), attacks only when its win chance is ≥ 60% and you have ≤ 1 spare member, and strikes back within a month if hit.

## 11. Fights (Stage 2)

### 11.1 Core rules
- **Only spare members fight.** Guards and business staff stay at their posts. Every spare member is a member you pay but who earns nothing: a war chest has a cost.
- **Visibility:** you always see the rival's total members, spare members, guards on each block and Net Worth. Their cash is hidden.
- **1 fight per month per family. No fights in months 1–2.**
- **Win chance is shown before you confirm.**

### 11.2 Win chance
```
Defense   = target block's guards + 75% of the defender's spare members
Win chance = Attackers² ÷ (Attackers² + (1.35 × Defense)²)
```
*Example: a bar (2 guards) whose family has 2 spare members → Defense 3.5. With 4 attackers: 42%. With 6 attackers: 62%.*

### 11.3 Costs and injuries
| | Attacker | Defender |
|---|---|---|
| Preparation | ¥200 per fighter | — |
| Heat | +20 | +5 |
| Trust | −4 | — |
| Injured if attacker **wins** | 20% of fighters | 50% of defenders |
| Injured if attacker **loses** | 50% of fighters | 20% of defenders |

Injured members are out for **2 months** and still paid. A block with injured guards earns less until they return.

### 11.4 Rewards
- **Raid 殴り込み (first):** the target business **closes for 2 months** and you **steal 1 month of its income**. The map doesn't change.
- **Takeover (after Raid is tested):** you win the block; the business on it is destroyed; you must guard the lot. Needs a bigger margin (home advantage 1.5).

### 11.5 Townspeople rule
Fights on or next to residential blocks cost **extra Trust** (value to be tested). The player still has **no command** to harm townspeople directly.

### 11.6 Simulation result (Nov 6, ~25,000 bot games)
- With weak defense, a family hoarding 7 fighters won 82–86% of games → defense rules added.
- With these rules, fixed styles beat each other in a circle: **Raider beats Peaceful (70–84%) · Guarded beats Raider (94%) · Peaceful beats Guarded (100%)**.
- A family that **reads the rival's visible strength and adapts** beat every fixed style (63–85% head-to-head).
- Fights stay rare (~1–2 per game), so each one is a big moment.

## 12. Hidden Rules (for the player to discover)
- Low fees → households move in, so fee income compounds; high Trust raises all income.
- Restaurants cool Heat; police-adjacent land is cheap but hot.
- Real estate makes you rich on paper, but cash can still run out.
- The best number of gambling dens is 1–2; a third usually costs more in Heat, Trust and bribes than it earns.
- A visible pile of spare members deters raids; no spare members invites them.

## 13. 10-Second Hesitation Moments
- *"Open an entertainment venue in month 1? It uses almost all my cash and earns nothing for 2 months."*
- *"Raise fees to overtake the rival in the final month? Trust will drop to 15."*
- *"Build a gambling den 1 block from the police box?"*
- *"Raid their bar? 62% chance, but if I lose, 3 of my men are out for 2 months."*
- *"They have 5 spare men and I have 1. Hire more, or bet they won't attack?"*

## 14. Win / Lose
- **Win:** after 12 months, your Net Worth is higher than the rival's.
- **Early win (optional):** the rival goes bankrupt or loses its HQ.
- **Instant loss:** cash below zero · Trust = 0 · you lose your HQ.
- **Heat 100:** police raid takes your highest-Heat business; Heat resets to 50.

## 15. Visual Direction (rough)
**2D top-down city in a Japanese Showa-era style.** Details to be defined later.

## 16. Out of Scope for MVP
Multiple eras · seasons/calendar · real-time · online multiplayer · AI-written dialogue · named members/personalities · rival personalities · customer preferences/distance rules · character animation

## 17. Build Roadmap
| Stage | Goal | Includes |
|---|---|---|
| **1. Core loop** | Playable start to finish; fun from the numbers alone | Mirrored 8×5 map, buying land + guards, members (recruit/upkeep), 5 businesses with build time, fees/rent/real estate, random demand shown in Street Report, foot traffic bonus, police-box Heat, Trust income effect, bribes, generic rival, 12 months, win/lose, simple customer-dot animation · placeholder visuals |
| **2. Fights + depth** | Hard decisions | Visible rival strength, spare-member squads, **Raid**, injuries, rival fight behavior · then **Takeover**, event cards, adjacency rules, upgrade cards (pick 1 of 3) |
| **3. Polish** | Beautiful and alive | Final Showa-style art, smoother animation, sound, (optional) AI-written short dialogue, **2-player mode: a friend plays the rival family** |

**Each stage must be playtested and fun before moving to the next.**

## 18. Known Issues From Testing
- **Months 10–12 can feel passive:** both families run out of lots and pile up cash. Stage 2 fights and upgrades give that cash a use.
- **An entertainment venue in month 1 is the strongest opener.** If every playtester does it, raise its cost or lower starting cash.
- Fight results come from bots that play the economy worse than a good human; re-check after playtesting.

## 19. Open Questions
1. Extra Trust cost for fights on residential blocks: how much?
2. Allow pulling guards off blocks to fight (that block earns nothing and is undefended that month)?

## 20. Parking Lot (ideas for after MVP)
- Takeover of residential/shop blocks; HQ assault rules
- Scouting / hidden information (e.g., spare members only visible near your territory)
- Customer preferences, distance and shop capacity (from v1.1)
- Seasonal calendar (from v1.1)
- Fear meter alongside Trust
- Named members with loyalty, skill and ambition
- Rival personalities (hot-headed / cunning / rich but cowardly)
- Deal cards from politicians and the merchants' association; truces
- Multiple Showa eras with changing rules
