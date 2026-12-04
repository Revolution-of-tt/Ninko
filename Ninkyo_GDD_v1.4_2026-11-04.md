# NINKYŌ 任俠 — Game Design Doc v1.4
*Nov 4, 2026 · Status: MVP scope locked*
*Builds on v1.3: the townspeople meter is now called **Trust** on screen. Earlier versions are kept unchanged.*

---

## Decisions Log
| Decision | Choice |
|---|---|
| Game title | **Ninkyō 任俠** |
| Townspeople meter name | **Trust** (the in-world idea is still ninkyō; "Trust" avoids confusion with the game title) |
| Game mode | Single-player, **turn-based** |
| Win condition | Higher **Net Worth** than the rival after 12 months |
| Customer flow | **Animation only** (makes the city feel alive). Monthly income uses a **random** demand roll |
| Random demand timing | **Shown at the start of each month** in the Street Report, so players can react |
| Seasons / calendar | **None** in MVP |
| Rival personality | **Generic** rule-based rival in MVP (no specific personality) |
| Kobun (members) | **No names or personalities** in MVP; generic manpower only |
| Visual direction | 2D city, Japanese Showa-era style (details later) |

---

## 1. One-liner
**You are the boss of a yakuza family in Showa-era Japan. Run your district and become wealthier than the rival family within one year, without making the townspeople suffer.**

A single-player, turn-based management strategy game. One session is about 25 minutes. Low reading: played through the map and numbers.

## 2. Design Pillars
1. **Run the district.** The map is the game board; where things are placed matters.
2. **Race the rival.** Their wealth is always visible, like a race.
3. **Ninkyō 任俠.** You can be gray, but the townspeople are your foundation. Hurting them hurts you.

**Target feelings:** curious · clever · powerful

## 3. Setting
- Fictional district **Hanabishi-chō (花菱町)** in a fictional port city, with a train station at its center.
- Inspired by the **Showa era** during Japan's early economic growth (roughly 1950s–60s): bars, restaurants and entertainment are booming.
- All gangs are **fictional**. No real organizations are referenced.
- ⚠️ Historical details need more research, but the game does not need to be historically exact.

## 4. Session Structure
- **1 game = 12 months (1 year)** · ~2 min per month · ~25 min total
- **Turn-based.** The player ends each month manually. No time pressure.

**Each month has 4 phases:**
1. **Street Report + Plan** — See this month's demand roll for every business (Slow / Normal / Busy). Then assign members to blocks, buy property, build businesses, set protection fees.
2. **Street Life** (~5–10 sec animation) — Customer dots walk from the station, port, factories and offices into shops (yours and the rival's). Income numbers float up.
3. **Event** — The rival makes a move / the police appear / a deal is offered. (One card, max 2 lines.)
4. **Report** — Monthly income summary + your Net Worth vs. the rival's.

## 5. City Map — Hanabishi-chō (MVP: 8×5 = 40 blocks)

```
        A        B        C        D        E        F        G        H
 1   [FAC]    [FAC]    [ R ]    [SHR]    [ R ]    [OFF]    [OFF]    [PORT]
 2   [ R ]    [ · ]    [ · ]    [ · ]    [ · ]    [ · ]    [ · ]    [PORT]
 3   [HQ★]    [ · ]    [YOK]    [STN]    [YOK]    [ · ]    [ · ]    [PORT]
 4   [ R ]    [ · ]    [ · ]    [SHO]    [KOB]    [ · ]    [HQ✖]    [PORT]
 5   [ R ]    [ R ]    [ · ]    [SHO]    [ · ]    [ R ]    [ R ]    [PORT]
```

| Symbol | Zone | Role in the game |
|---|---|---|
| **STN** 🚉 | Train station (city center) | Landmark. Adjacent blocks get the **high foot traffic** bonus. Main source of animated customers |
| **YOK** 🏮 | Yokochō alleys beside the station | Buildable. Small capacity, but always high foot traffic. Prime location |
| **SHO** 🛍 | Shopping street (shōtengai) | Controlled for **shop rent** |
| **R** 🏠 | Residential | Controlled for **protection fees** from each household |
| **·** ⬜ | Empty lot | Buy, then build a business |
| **SHR** ⛩ | Shrine | Landmark. Adjacent blocks get the high foot traffic bonus |
| **KOB** 🚓 | Police box (kōban) | Landmark. Blocks within 1 block gain Heat faster |
| **FAC** 🏭 / **OFF** 🏢 / **PORT** ⚓ | Factories / offices / port | Landmarks. **Visual sources** of animated customers only (no rules in MVP) |
| **HQ★ / HQ✖** | Your HQ / rival HQ | Losing your HQ = defeat |

**Layout intent:** your family starts in the west, the rival in the east. The **center (station, alleys, shopping street) is the prize** both families compete for.

**Control rule:** a block only produces income if at least 1 member is assigned to it. Each block belongs to **you / the rival / no one**.

## 6. Income Sources
| Source | How you get it | Character | Side effects |
|---|---|---|---|
| **Protection fees** | Control residential blocks | Steady. Set Low / Mid / High per block | High → Trust drops, households move out |
| **Shop rent** | Control shopping-street blocks | Fixed income | Unsafe district → shops close |
| **Real estate** | Buy land/buildings | Lump-sum cost; earns rent + value growth | Counts toward Net Worth, but ties up cash |
| **Own businesses** | Build on land you own | Highest income | Each type has different risks (below) |

**Own businesses (MVP: 5 types):**
| Business | Build cost | Base income | Heat | Trust | Notes |
|---|---|---|---|---|---|
| 🏮 **Street stall / yatai** (tekiya) | Very low | Low | – | ⬆ slightly | Cheap early-game income |
| 🍜 **Restaurant** | Mid | Low–Mid | – | ⬆ | Calms adjacent blocks (lower Heat) |
| 🍶 **Bar** | Mid | Mid | ⬆ slightly | – | |
| 🎭 **Entertainment venue** | High | Mid–High | ⬆ | – | |
| 🎲 **Gambling den** (bakuto) | High | Highest | ⬆⬆ | ⬇ if next to homes | |

**High foot traffic bonus:** businesses next to the station, the yokochō alleys or the shrine earn extra income.

*Exact numbers will be set during Stage 1 balancing.*

## 7. Customer Flow (animation + random demand)
**Mechanics (simple):**
- Each month, every business rolls a **random demand result**: Slow / Normal / Busy (e.g., income ×0.8 / ×1.0 / ×1.2).
- The roll is **shown at the start of the month** in the Street Report, so the player can plan around it (e.g., guard a Busy block, delay investing in a Slow one).
- Businesses built during the month count as Normal for that month.
- Monthly business income = base income × traffic bonus × random demand.
- Customer flow has **no other rules** in MVP: no preferences, no distance, no capacity.

**Animation (visual only):**
- During the Street Life phase, colored dots walk from landmarks to businesses.
- **More income = more dots** entering that shop.
- 4 dot colors for flavor, matching where they come from:

| Dot | Comes from | Usually walks to |
|---|---|---|
| 👷 Workers | Factories | Street stalls, restaurants |
| ⚓ Sailors | Port | Bars, gambling dens |
| 💼 Salarymen | Station, offices | Bars, entertainment |
| 🧳 Merchants | Station, shopping street | Restaurants, shopping street |

## 8. Core Meters (0–100, except money)
| Meter | Meaning | If too low / too high |
|---|---|---|
| 💰 **Cash** | Money for monthly spending | Below zero = bankrupt, instant loss |
| 👑 **Net Worth** | Cash + real estate value + business value | **Decides the winner** |
| 🏮 **Trust** | How much townspeople trust and respect you (your ninkyō as they see it) | 0 = the district turns on you, loss |
| 🚨 **Heat** | How closely the police are watching | 100 = police raid, lose your highest-Heat business |
| 👥 **Manpower** | Number of members | Too few = can't hold blocks |

## 9. The Rival
- One rival family. **Generic behavior in MVP** (no specific personality).
- Plays by **the same rules** as you: collects fees, buys land, builds businesses, bribes police.
- Each month it picks an action with simple rules, e.g. *expand to a free block* → *build a business* → *bribe police if Heat is high*.
- You can always see the rival's **Net Worth and businesses** on the map, but not its plans.

## 10. Gray Actions (side mechanic · Stage 2)
**⚔️ Clash with the rival (fight over a block)**
- Before confirming, see your **win chance %** (based on manpower + home advantage).
- Lose = lose members · Win = take the block.
- Heat ⬆ for both families.
- **Clashes in residential blocks → Trust ⬇** (the townspeople suffer).

**💴 Bribe the police**
- Pay cash → Heat ⬇
- Hidden rule: the more often you bribe, the more it costs, and the police may sell information to the rival.

**🤝 Truce / profit split**
- The rival may offer to split a contested block or a truce for X months.
- **You can break it**, but Trust ⬇ (people see you as dishonorable) and the rival becomes more aggressive.

**Townspeople rule:** the player has **no command** to harm townspeople directly. But some choices hurt them indirectly (high protection fees, clashes in residential blocks, gambling dens next to homes). The system punishes this through Trust.

## 11. Hidden Rules (for the player to discover)
- Fair protection and low fees → **households move in**, so fee income grows over time (compounding).
- **Adjacency matters:** restaurants calm nearby blocks (lower Heat) · gambling dens next to homes lower Trust · businesses near the police box gain Heat faster.
- High Trust → townspeople warn you before a police raid (raids hit softer).
- Real estate makes you rich on paper, but if cash runs out you can go bankrupt while "rich."

## 12. 10-Second Hesitation Moments
- *"Clash for this block? 62% win chance, but it's in the middle of a residential area."*
- *"Raise protection fees to overtake the rival in the final month? Trust will drop to 15."*
- *"Buy the alley lot next to the station, leaving only enough cash for next month?"*
- *"Build a gambling den 1 block from the police box?"*
- *"Your alley bar is Busy this month, but the rival is moving in next door. Guard it, or expand elsewhere?"*

## 13. Win / Lose
- **Win:** after 12 months, your Net Worth is higher than the rival's.
- **Early win (optional):** the rival goes bankrupt or loses its HQ.
- **Instant loss:** cash below zero · Trust = 0 · you lose your HQ.
- **Heat 100:** not an instant loss, but a police raid takes your highest-Heat business.

## 14. Visual Direction (rough)
**2D top-down city in a Japanese Showa-era style.** Details to be defined later.

## 15. Out of Scope for MVP
Multiple eras · seasons/calendar · real-time · online multiplayer · AI-written dialogue · named members/personalities · rival personalities · customer preferences/distance rules · character animation

## 16. Build Roadmap
| Stage | Goal | Includes |
|---|---|---|
| **1. Core loop** | Playable start to finish; fun from the numbers alone | 8×5 city map, 5 businesses, 3 income sources + own businesses, 5 core meters, foot traffic bonus, random demand, generic rival, 12 months, win/lose, simple customer-dot animation · placeholder visuals |
| **2. Gray + depth** | Hard decisions | Clashes (with win %), police bribes, truce deals, event cards, adjacency rules, upgrade cards (pick 1 of 3 each month) |
| **3. Polish** | Beautiful and alive | Final Showa-style art, smoother animation, sound, (optional) AI-written short dialogue, **2-player mode: a friend plays the rival family** |

**Each stage must be playtested and fun before moving to the next.**

## 17. Open Questions
None for MVP scope. Next step: numbers sheet and/or paper prototype.

## 18. Parking Lot (ideas for after MVP)
- Customer preferences, distance and shop capacity (from v1.1)
- Seasonal calendar: New Year, cherry blossoms, rainy season, summer festival, year-end parties (from v1.1)
- Fear meter alongside Trust
- Named members with loyalty, skill and ambition (promoted members may split off)
- Rival personalities (hot-headed / cunning / rich but cowardly)
- Deal cards from politicians and the merchants' association
- Multiple Showa eras with changing rules
