# NINKYŌ 任俠 — Game Design Doc v3.4
*v3.4 · Dec 1, 2026 · Step 5: **Takeover from month 13** and one **late-game offer** (the Olympic contract, month 13). Hidden free gang members tested and parked. Numbers: **Ninkyo_Numbers_v17_2026-12-01.xlsx** → `data/game-data.json` (v17 = v16 + `takeover`, `opportunities`, `opportunityRules`). Evidence: Exploration Checkpoint 9. Builds on v3.3 (kept unchanged).*
*v3.3 · Nov 28, 2026 · grey blocks get a job (Port bars, Offices restaurants, Factory stalls) and the street stall's real role is shown (S5c). v3.2: guided first game (S5a, built), rival tiers 4–6 (S5b, built)*
*Builds on v3.2 (kept unchanged). Numbers: **Ninkyo_Numbers_v16_2026-11-28.xlsx** → `data/game-data.json` (v16 = v15 + `greyBonus` + every rival tier `eco.placeAware`). Evidence (v3.3): Exploration Checkpoint 8. Earlier (v3.2): Evidence: Exploration Checkpoints 6 (designer-style bot) and 7 (rival fixes); first-timer notes `Ninkyo_Playtest_Notes_S4_Tester_2026-11-20.md`; screens spec `Ninkyo_S5a_Guide_and_Clarity_Spec_2026-11-20.md`.*
*Status (v3.2): Stage 1 finished (R3). Stage 2 fights built (S1–S3) and reworked in S4 (S4a, S4b). After the S4 playtests: **S5a built** (`fce9824`), **S5b built** (`2ee5376`, data v15), **S5c next** (grey blocks + stall screens, data v16). Then a re-playtest with new first-timers, then Steps 4–5 (stall, Port/Offices, Takeover, hidden free gang members, late game), then Stage 3.*
*v3.1 evidence (kept): Numbers v14 (`unlock`, `rivalTiers`), `Simulations/Ninkyo_Sim_Report_v12_2026-11-14.md` and §18. Earlier GDD versions are kept unchanged.*
*Wording: gang fights are called **Attack** everywhere in the game (v3.1). "Police raid" always means the police. The "What changed in v3.0" box and §18 history keep the old word "raid" for gang fights.*

> **What changed in v3.4 (from v3.3): Step 5, Takeover and the late-game offer**
> - **Takeover (from month 13):** when you attack an open business you choose **Take it** or **Just close it**. A won "Take it" attack makes the business **yours** (block, business and its income) instead of closing it for 2 months. Your surviving fighters staff it. Village and Shops: close only. Before month 13 every attack just closes (§11.8)
> - **The rival takes only from tier 5.** Tiers 1–4 always just close, so first-timers face exactly the v3.3 rival (§10.1)
> - **The Olympic contract (month 13):** announced in month 11. In month 13 either family (or both) may pay **¥20,000** once and get **¥6,000 at every payday in months 14–18** (+¥10,000). Net Worth counts the payments still to come (§6.8)
> - Unchanged: every other number, the fight rules, the head start per tier. **Hidden free gang members** were tested and **not adopted** (§18, §20)
> - *Why:* testers said attacks feel minor and the last months have little to decide. Takeover gives months 13–18 a big choice (attack to take, or keep men home), but any earlier or wider Takeover snowballed (first-timers 42% → 1% at tier 3). The offer gives a "save or build" choice in months 11–13. It does **not** make selling worth it: a sale lowers the value of all your other land and puts the block back on the market for the rival (Checkpoint 9)

> **What changed in v3.3 (from v3.2): Step 4, stall and grey blocks**
> - **Grey blocks get a job:** a **bar next to the Port earns ×1.2** (sailors), a **restaurant next to the Offices ×1.2** (salarymen at lunch), a **street stall next to the Factory ×1.5** (workers' street food). On top of the station/shrine bonus; no stacking (§5)
> - **The rival picks where to build**, every tier: business and space together, by what that block really earns (§10.1)
> - **The stall's role is shown, not buffed:** it's a cheap way to use land now and **upgrade later for only +¥125** (25% of ¥500, no demolition month). Build panel, guide and one tip say so (§6.4, §12, §23)
> - Unchanged: every other number; the head start (first mover still 50.7% with the new rule)
> - *Why:* the best bots already use stalls as placeholders (build in month 1, convert later; without stalls the designer-style bot drops 43% → 22% at tier 6), but the game never says so, and beginners keep stalls to the end, which loses. Every stall buff helped the tier-1 rival and hurt first-timers. The grey-block bonus moves win rates by about ±5 points, keeps the first mover fair and gives "where to build" a reason (Checkpoint 8)

> **What changed in v3.2 (from v3.1): S4 playtests**
> - **Guided first game (S5a, built):** months 1–4 of a player's first game teach by doing (one-line bubble + arrow, done by game state, never blocks, Skip guide), then one-time tips. Colour code, −29% words, result preview on every confirm ("¥12,000 → ¥8,500"), rival moves replayed on the map, "+ Recruit" in the top bar, grey blocks labelled "Customers: …", How to play opens on a 5-line short version (§23 "v3.2 additions")
> - **Rival tiers 4–6 (S5b):** **Shops first from month 8**, **attack whenever it is worth it** (no more "only when you have ≤ 4 free"), and a **late push from month 13** (60% win chance enough, up to 30 fighters) (§10.1)
> - **"Rival hired N men" chip** says what it means: "Rival hired 10 men · its Defense +15 on every block" (they defend; an attack is not implied)
> - Unchanged: every economy and fight number, tiers 1–3, the head start per tier
> - *Why:* the designer took both Shops every game and was rarely attacked (Playtest Notes S4); a bot copying his style (Checkpoint 6) confirmed it. A big war chest still deters attacks: that is the rule working (§10.1). First-timers all lost their first game because nobody read How to play (S5a)

> **What changed in v3.1 (from v3.0): Stage 2 playtest review**
> - **Early lock:** an entertainment venue can't be started before **month 4**, a gambling den not before **month 6** (building or converting, both families). Bars, restaurants and stalls are free from month 1. This removes the month-1 venue opener (§6.4)
> - **Converting has no demolition month** any more (the 25% fee stays): a stall can become a bar, and later a venue, without losing a month (§6.6)
> - **Rival v2:** six skill tiers and a **rival rank** kept between games (a win moves the rival one tier up, a loss one tier down, the first game is tier 1). One difficulty, no menu. The top tier saves less, builds bigger, defends in proportion to your free gang members, **attacks whenever it is worth it**, and plays differently when behind or ahead (§10.1)
> - **Going first costs more, and depends on the tier:** the first mover starts with ¥10,600 against tiers 1–3, ¥10,200 against tier 4, ¥9,800 against tiers 5–6 (was ¥11,150) (§4)
> - **"Attack"** replaces "raid" for gang fights in every screen text; "police raid" stays (§11)
> - **Playtest fixes (S4):** clearer fight banners, next month's projected Suspicion and per-month changes of Trust and Suspicion, "Staff all", the recruit stepper resets, the screen fits a laptop window, a "pays back in ~N months" line in the build panel (§23)
> - Unchanged: start cash ¥12,000, land, all business numbers, fees, bribes, every fight number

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
| Converting a business | **Yes** (v2.2): new build cost + 25% of the old build cost, then normal build time (v3.1: no demolition month) |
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
| Turn order | **Coin flip** at the start; the winner moves first every month and starts with less cash: **¥10,600 / ¥10,200 / ¥9,800** depending on the rival tier (v3.1, was ¥11,150); the other family ¥12,000 |
| Land boom | Every block bought (by either family) raises the price of remaining free blocks: Empty spaces **9%** (v2.2, was 5%), Village and Shops **3%** (v2.4); every sale undoes one rise |
| Village and Shops effects | **Village:** −1 Suspicion per block per month · **Shops:** +5% income for all your businesses per block (v2.4) |
| Balance check | v3.1: **per-tier runs** (tier-1 habits as the player against each rival tier, compared with `balance-targets-v14.json`) and, in the design sims, a pool of styles playing each other from both seats. The v2.2 mirror gate (rival vs rival, first mover 47–53%) is information only |
| Kobun (gang members) | **No names or personalities** in MVP |
| Visibility | Rival's **gang members (working / total), guards per block, businesses and Net Worth are visible.** Rival **cash is hidden** (v3.4: hiding free gang members tested, not adopted) |
| Fights | **Free gang members only.** One kind of fight, the **Attack**; from month 13 a business attack can be a **Takeover** (v3.4) |
| Takeover (v3.4) | **From month 13**, open businesses only; attacker chooses Take or Just close; surviving fighters staff it; the rival takes from **tier 5** |
| Late-game offer (v3.4) | **Olympic contract:** announced month 11, open month 13, ¥20,000 → ¥6,000 a month for months 14–18; both families may take it; the rival takes it when it has the cash and saves for it from tier 5 |
| Hidden free gang members (v3.4) | **Not adopted:** a range instead of the exact number gave fewer fights, not more (Parking Lot) |
| Attack targets (v3.0) | Open businesses, **Village and Shops blocks** (extra Trust cost). Not HQ or Empty spaces |
| Fight defense (v3.0) | Staff/guards + **1.5 ×** the defender's free gang members |
| Fight losses (v3.0) | **Lost for good**, no injuries; the defender's free gang members are lost first |
| Repeat fights (v3.0) | **Rising Suspicion** (+20, +30, +40…), no cooldown: full freedom at a rising price |
| Fight orders (v3.0) | **Secret** until Street Life; cancelled at no cost if the target is gone |
| Pulling guards to fight | **No** (Stage 2 v1) |
| Early lock (v3.1) | Entertainment venue from **month 4**, gambling den from **month 6** (start of building or converting). Bars free |
| Converting time (v3.1) | **No demolition month**; the 25% fee stays |
| Grey blocks (v3.3) | Port: bar ×1.2 · Offices: restaurant ×1.2 · Factory: stall ×1.5 (sharing a side; no stacking) |
| Rival placement (v3.3) | Every tier picks business + space together by real income |
| Rival tiers 4–6 (v3.2) | Shops first from month 8 · attack whenever worth it · late push from month 13 |
| Guided first game (v3.2) | On until a player finishes a game; Title checkbox "Guide me"; teaches by doing in months 1–4, then one-time tips |
| Rival tiers and rank (v3.1) | **Six tiers**; rank kept between games: win +1, loss −1, first game tier 1. One difficulty, no menu |
| Gang-fight word (v3.1) | **Attack** (buttons, panels, banners, reports). "Police raid" stays for the police |
| Build stages | **Stage 1** = first playable build · **Stage 2** = fights + depth · **Stage 3** = art, sound, polish (see §17) |
| Visual direction | 2D city, Japanese Showa-era style (details later) |

---

## 1. One-liner
**You are the boss of a yakuza family in Showa-era Japan. Run your district and become wealthier than the rival family within a year and a half, without making the townspeople suffer.**

A single-player, turn-based management strategy game. A first game takes about 35–40 minutes (an experienced player: ~9). Low reading: played through the map and numbers.

## 2. Design Pillars
1. **Run the district.** The map is the game board; where things are placed matters.
2. **Race the rival.** Their wealth and strength are always visible, like a race.
3. **Ninkyō 任俠.** You can be gray, but the townspeople are your foundation. **You can hurt the town, but the town remembers** (v3.0: attacking a Village costs a lot of Trust).

**Target feelings:** curious · clever · powerful

## 3. Setting
- Fictional district **Hanabishi-chō (花菱町)** in a fictional port city, with a train station at its center.
- Inspired by the **Showa era** during Japan's early economic growth (roughly 1950s–60s).
- All gangs are **fictional**. No real organizations are referenced.
- ⚠️ Historical details need more research, but the game does not need to be historically exact.

## 4. Session Structure
- **1 game = 18 months** · ~2 min per month for a first-time player · ~35–40 min total (first game target: **40 minutes or less**)
- **Turn-based.** The player ends each month manually.
- **Coin flip at the start** decides who moves first for the whole game. The first mover gets first pick of free blocks every month but **starts with less cash** than the other family's ¥12,000: **¥10,600** against rival tiers 1–3, **¥10,200** against tier 4, **¥9,800** against tiers 5–6 (v3.1; was ¥11,150 for everyone). When the rival moves first, its moves for the month happen before your planning and appear in the Street Report ("Rival this month"). When the rival moves second, it acts after you press End month and **before Street Life**, so its new businesses appear in the animation.
- **Coin-flip screen** shows only **starting** amounts for the current rival tier (e.g. "You start with ¥10,600; the rival starts with ¥12,000") and the line "Going first costs ¥1,400 to keep the game fair." It also shows the rival rank ("Rival rank 1 of 6"). It never shows the rival's current cash.
- *Why it grew (v3.1):* with venues and dens locked early, the first mover's edge is picking land first, and that is worth more against a rival that plays better. Sims: among strong styles the first mover wins 49.0% at −¥2,200 against the top tier; against tiers 1–2 that would over-compensate, so the amount is set per tier.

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
| Factory / Port / Offices | 1 each | No | — | — | — | Customer sources. **v3.3:** next to the Factory a street stall earns ×1.5, next to the Port a bar ×1.2, next to the Offices a restaurant ×1.2 |

- **Bonus space** (next to the station or shrine, sharing a side): business income **+30%**, price **×1.5**.
- **Watched space** (within 1 block of the police box): price **×0.7**, but businesses gain Suspicion **×1.5**. The ×1.5 applies **only to Suspicion going up**; a restaurant still calms −2.
- An empty space can be both a bonus space and watched.
- **Grey-block bonus (v3.3):** a business sharing a side with the matching grey block earns its multiplier (stall–Factory ×1.5, bar–Port ×1.2, restaurant–Offices ×1.2) on top of the station/shrine ×1.3 and the Shops bonus. A space next to two matching grey blocks takes the larger multiplier. Tiles show the badge ("×1.2 bar").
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

- **Early lock (v3.1):** an **entertainment venue can be started from month 4** (it opens in month 6), a **gambling den from month 6** (opens in month 8). This applies to building and to converting, for both families. The build panel shows "Available from month 4". *Why:* a venue on a bonus space in month 1 was the strongest opener and made who-moves-first decisive. Locking bars too was tested and rejected: it left one dominant build (§18).
- **Bonus space bonus:** +30% income on empty spaces next to the station or shrine.
- **The stall is a stepping stone (v3.3):** build it on land you can't fill yet, then convert it: the convert fee is only 25% of ¥500 = **¥125**. Keeping stalls to the end loses (sims). Next to the Factory it earns ×1.5.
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
- **Time (v3.1):** **no demolition month**: the new business starts building at once and takes its normal build time; it opens once staffed (stall → bar opens 1 month later). The target type must be unlocked (venue from month 4, den from month 6).
- The old business is lost (its 70% value leaves Net Worth; its staff become free). Income already paid this month for it is kept. Trust on build applies to the new business.
- The rival converts too (§10).
- *In the sims:* "never convert" wins 44–46% against the rival, and converting *instead of* buying land loses badly. Converting pays, but not automatically.

### 6.7 Staff on opening (v2.2)
- Building hires nobody. When a business is **ready to open** (its build time has passed), it needs its gang members.
- **Staff it** (Block panel, or the "ready to open" line in the Street Report): assign free gang members or hire the missing ones (¥400 each). It opens at once and pays this month's income.
- **Until it is staffed it earns nothing**, adds no Suspicion and no monthly Trust, and can't be attacked or raided by the police. It still counts in Net Worth.
- A Street stall is staffed as part of building it (it opens the same month).
- The rival staffs its ready businesses first thing in its turn.

### 6.8 The late-game offer: Olympic construction contract (v3.4)
- **Announced in month 11:** the Street Report shows "Coming in month 13: Olympic construction contract · pay ¥20,000 → ¥6,000 a month in months 14–18 (+¥10,000)". So families can **save** (build less in months 11–12) or not.
- **Open in month 13 only.** Each family may take it **once**, paying **¥20,000 from cash in hand** (all at once). Both families can take it; it isn't a race.
- **Pays ¥6,000 at every payday in months 14–18** (5 paydays). Not changed by demand or Trust. It can't be attacked, raided or sold.
- **Net Worth** counts the payments still to come (taking it raises Net Worth by +¥10,000 at once; each payday moves ¥6,000 from "contract" to cash).
- **The rival** takes it whenever it has ¥20,000 in cash that month. From **tier 5** it also saves for it: in months 11–12 it keeps ¥20,000 on top of its reserve.
- *Why one simple offer:* cash is short until month 13 (¥1–10k) and then piles up (¥60–127k by month 18) with nothing to buy. The offer turns that gap into a choice. Bigger offers that force selling (¥60k) made the sellers lose, because selling a block lowers the value of every Empty space you still own and the rival buys the block back (Checkpoint 9). Selling stays a last resort on purpose (§6.5).
- Numbers: Numbers v17 › Settings V17 (`opportunities`, `opportunityRules`).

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
| 👑 **Net Worth** | Cash + land value + business value (+ contract payments still to come, v3.4) | **Decides the winner** · visible to both · **Empty spaces count at sale value** (today's price − 3%), so they rise with the land boom; Village, Shops and HQ at book value (+2%/month) |
| 🏮 **Trust** | How much townspeople trust you | Changes all income ±20% · 0 = loss |
| 🚨 **Suspicion** | Police attention | Cools 5/month · 100 = raid: lose your most suspicious open business, Suspicion resets to 50 |
| 👥 **Gang members** | Working / total, free | Visible to both · gang members lost in a fight are gone for good (v3.0) |

*Why sale value:* with book value, selling every block in the last month (even blocks with a cheap stall) jumped Net Worth far above book and won 84.5% of sim games. With sale value, selling never raises Net Worth by itself (that trick now wins 35.6%). Side effect: your Net Worth rises when **anyone** buys land (the Month Report explains it, §21).

## 9. Bribes (Stage 1, both families)
- First bribe ¥2,000, each later bribe **+50%** (2,000 → 3,000 → 4,500…).
- Each bribe removes **25 Suspicion**. Max 1 per month.
- *Stage 2 hidden rule:* frequent bribing may lead the police to sell information to the rival.

## 10. The Rival
*v3.1: the rules in this section are **rival tier 1** (and the base of tier 2). The tiers and the rank are in §10.1.*
- One rival family with the **same starting values and rules** as the player.
- Each month it first **staffs every business that is ready** (free, hiring as needed), then runs a priority list (Numbers sheet › Rival tab): bribe if Suspicion ≥ 70 → keep a cash reserve → build the best affordable business that can still **earn for at least 4 months** (skips gambling if Trust < 40) → buy free blocks → **convert** → adjust fees by Trust.
- **Fees:** High when Trust ≥ **95**, Low while Trust ≤ **80** (v2.2; was 70 / 30). In practice it builds Trust with Low fees first, then cashes in. *(With the old thresholds it sat at Mid fees all game, and over 18 months a Low-fees player beat it 70–77% of the time.)*
- **Converting:** only when no free block is affordable: it converts its lowest-earning ready business into the best affordable type that earns at least **2× as much** and can earn for at least **4 months** (counting demolition; v2.3, was 3), keeping its reserve. If that business has no good upgrade it tries the next-lowest.
- **No limit on actions per month.** After each action it re-reads the list from the top and keeps going while a rule applies and it can afford it. (A max-actions setting stays in the data as a difficulty knob: 99 = no limit; e.g. 2 could be an Easy mode later.)
- **What counts as an action:** buying a block, building, converting, bribing. Hiring (part of buy/build/staff) and changing fees are free.
- **Reserve:** 2 months of salaries. It only buys, builds or converts if its **cash in hand** stays at or above the reserve after the move and any hiring. A bribe only needs enough cash to pay for it.
- It follows the same payday and cash rules as the player and **never sells** land. In Stage 1 it never dismisses; from Stage 2 it dismisses free gang members above its war chest.
- **Which free block it buys:** empty spaces first (bonus, then normal, then watched), then Shops, then Village. Anywhere on the map.
- Attacks and every other rule apply to the rival exactly as to the player.
- **Difficulty (later):** with a 1.5-month reserve the rival plays like a sensible human ("Hard"), but it is fragile (§18). Normal stays at 2 months.
- **Stage 2 fight behavior (v3.0, Numbers › Rival rows 29–32 and 48–55).** Checked at the start of its turn, after staffing and before its economy moves:
  1. **Strike back:** if you hit it last month, it attacks your best target if it can reach a **≥ 50%** win chance.
  2. **Attack when you're weak:** if you have **≤ 1 free gang member**, it attacks your best target if it can reach **≥ 60%**, the target is worth **≥ ¥8,000** to the gap (in practice an entertainment venue or gambling den), and the expected gain is **≥ 1.5× the cost** (fighters, hires, expected losses, Trust). It may hire fighters if its 2-month reserve holds.
  3. **War chest:** keeps free gang members equal to **your lowest free count over the last 2 months**, up to **5**, and **never below 1 from month 3**. It hires up to that (keeping its reserve) and, after its economy moves, **dismisses** free gang members above it.
  - It **never attacks Villages or Shops**, never lets its Trust fall below **40** and doesn't attack if its Suspicion (incl. the rising step) would go above **70**.
  - *Why "your lowest over 2 months":* matching your current count let a player hire 5, make the rival match, and dismiss them the next month while the rival kept paying. Now you must hold them 2 months, and the rival lets its men go when you do (sims: that trick wins 39%).

### 10.1 Rival v2: six tiers and a rank (v3.1)
*Numbers v14 › Rival v2 → `rivalTiers` in the game data. Found by search and checked against counter-styles (Sim Report v12).*
- **One difficulty, no menu.** The game keeps a **rival rank** between games: after a win the rival moves **one tier up**, after a loss **one tier down**; the first game is **tier 1**. The coin-flip screen and the Rival panel show "Rival rank N of 6".
- **Same rules as the player in every tier.** A tier is only a set of habits; no hidden bonuses.

| Tier | Habits | First mover starts with |
|---|---|---|
| 1 | Today's rival (this section) | ¥10,600 |
| 2 | Tier 1 with a 1.25-month reserve; converts when the new business earns 1.5× | ¥10,600 |
| 3 | The top tier's economy, with a 1.5-month reserve and tier 1's fee rule; attacks only when you have ≤ 1 free gang member, from month 7 | ¥10,600 |
| 4 | The top tier's economy with a 1-month reserve; no behind/ahead switch; attacks when you have ≤ 2 free | ¥10,200 |
| 5 | The top tier with a bigger reserve | ¥9,800 |
| 6 | The top tier (below) | ¥9,800 |

**The top tier, in plain words:**
- **Economy:** High fees all game. Buys Empty spaces, then Shops, never Villages; at most 3 blocks a month. Until month 5 it builds nothing smaller than a restaurant, then the best business it can afford. At most 1 venue and 1 den (the den from month 10). Never converts. Keeps only the cash a Slow payday next month can't cover, plus half a month of salaries. Bribes at Suspicion 80.
- **Defense:** keeps free gang members equal to **half of yours** (your lowest count over 2 months), at least 1, up to 12; at least 5 for three months after you attack it. It doesn't dismiss them.
- **Attacks:** from month 3, never in a Slow month, never Villages or Shops, never with its Trust below 40 or its Suspicion above 60. It attacks when **you have ≤ 4 free gang members**, it can reach a **65%** win chance and the expected gain covers the cost. It strikes back at **45%**.
- **Behind** (its Net Worth 10% below yours, from month 4): no cash margin, up to 2 dens, attacks at 55%.
- **Ahead** (5% above yours): keeps 2 months of salaries, only strikes back.
- **Placement (v3.3, all tiers, `eco.placeAware`):** when it builds, the rival looks at every (own Empty space × allowed business) pair and takes the one with the highest monthly income on that block (station/shrine bonus, grey-block bonus) minus salaries, if it can afford it and keep its reserve. When converting, it compares the same block-based income.
- *Why not "ease off when ahead" for newcomers:* a rival that slows down when it leads can be gamed (a style that starts slowly on purpose won ~90%). The rank between games does that job instead.
- **v3.2 changes for tiers 4–6** (Checkpoint 7, `rivalTiers` keys `eco.shopsFrom`, `fight.weakAt` 99, `fight.late`):
  - **Shops first from month 8:** from month 8 a free Shops block comes before every Empty space in its buying order.
  - **Attacks whenever it is worth it:** the "you have ≤ 4 free gang members" condition is gone (tier 4: was ≤ 2); its usual test stays (65% win chance it can reach against your real Defense, expected gain covers the cost, Trust ≥ 40, Suspicion ≤ 60, never in a Slow month, never Villages or Shops). When **behind** it keeps the v3.1 rule (≤ 4 free, 55%); when **ahead** it only strikes back.
  - **Late push from month 13:** 60% win chance is enough, gain ≥ 0.7× cost, Suspicion cap 75, up to 30 fighters. Applied after the behind/ahead switch.
  - *Why a big war chest still stops it:* each of your free gang members adds 1.5 Defense on **every** block (8 free → a den defends at 16). A rival that attacks anyway loses more (sims: a bolder rival made the designer-style bot win 59% instead of 54%). More fights would need a rule change, not a habit (§19 Q20).
  - **Sims (300 unseen games per cell, v3.1 → v3.2):** designer-style bot tier 4 75 → 70%, tier 5 57 → 49%, tier 6 **54 → 41%**; strong styles at tier 6 32–49 → 27–47%; first-timer models at tiers 4–6 lose 0–3 points (they rarely reach these tiers). Rival gets 1.5 of 2 Shops against the designer style (was 0); rival attacks on that style 0.3 → 0.6 a game (0.4 in months 13–18). Rival losses 0. Tiers 1–3 unchanged.
- **v3.4 (Step 5, Checkpoint 9; `takeover.rivalFromTier`, `opportunityRules`):**
  - **Takeover only from tier 5.** Tiers 1–4 always "just close" (tier 4 too: with Takeover the designer-style bot fell 71% → 54% there, steepening the 3→4 step). From tier 5 it orders "Take it" when the expected gain of taking (loot + the business's income for both families for the months left + its value) covers the cost, with its usual attack test (65% / late push 60%, Trust, Suspicion, no Slow month).
  - **The offer:** every tier takes it when it has the cash; tiers 5–6 also save for it in months 11–12 (tier 4 saving made it weaker: designer style +9).
  - **Sims (300 games per cell, v3.3 → v3.4):** first-timer models unchanged at every tier; designer style tiers 1–3 −2 to −3, tier 4 72 → 67, tier 5 51 → 45, tier 6 46 → 42; fights +0.1–0.4 a game at tiers 3–6; the family ahead at month 12 wins as often as before. The rival takes ~0.3 businesses a game at tiers 5–6.
- **Sims v3.1 (300 games per cell):** first-timer models win 26–79% against tier 1 and 0–9% against tier 6; strong styles win 88–98% against tier 1 and 31–51% against tier 6; the best counter-style found against tier 6 wins 53%.
- **To watch:** the step from tier 3 to tier 4 is steep for mid-level play (a careful player: 40% → 5%). Tiers are data and can be added.

## 11. Fights (Stage 2, Attack v1, v3.0; called "Raid" until v3.1)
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

**What can be attacked:**

| Target | Guards (Defense base) | Can be attacked? |
|---|---|---|
| Open (staffed) business | its staff: stall 1 · restaurant 1 · bar 2 · venue 3 · den 4 | Yes |
| Village block (guarded) | 1 | Yes, **−10 Trust extra** for the attacker |
| Shops block (guarded) | 2 | Yes |
| Business under construction or waiting for staff | — | No (nothing to steal) |
| Anything closed by an attack · Empty spaces · HQ | — | No (HQ assault is a future version) |

### 11.2 Win chance
```
Defense    = target's staff/guards + 1.5 × the defender's free gang members
Win chance = Attackers² ÷ (Attackers² + (1.35 × Defense)²)
```
*Examples: a bar (2 staff) whose family has 1 free gang member → Defense 3.5: 4 attackers 42%, 6 attackers 62%. A gambling den (4 staff) with 1 free → Defense 5.5: 10 attackers 64%. The same den with 0 free → Defense 4: 7 attackers 63%.*
- *Why 1.5 (was 0.75):* free gang members are the ones who rush to help, so they count more than staff serving customers. At 0.75 a family needed 3+ idle men from month 3 to deter attacks, and that cost more than the attacks it stopped. At 1.5, **1 free gang member (¥100 a month) adds 1.5 Defense**: deterrence is affordable.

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
- *Why rising Suspicion and not a cooldown:* a "wait 4 months" rule kept fights rare but took away freedom. Rising Suspicion lets you attack any month at a rising price, uses the existing police and bribe system, and cuts attack-spam the most (an attacker with no defense: 7.0 → 4.9 fights a game).

### 11.4 What a won attack does (Attack 殴り込み)
- The target **closes for the next 2 paydays** and reopens at the start of month N+3 (attack in month 6 → closed in months 7 and 8, open again in month 9).
- **While closed:** no income, no Suspicion, no monthly Trust, and no block effect (a Village stops its −1 Suspicion; a Shops block stops its +5% business income). It can't be raided by the police or the other family. It still counts in Net Worth. Its staff stay assigned (and paid).
- The owner may **sell or convert** a closed business. Converting ends the closure (the new build time replaces it; no demolition month since v3.1).
- **Loot:** the attacker receives the **target's line from this month's payday** (its business income incl. demand and bonuses, the Village fee, or the Shops rent; after the Trust effect). The defender's cash is not touched: their loss is the 2 closed months. *Attack in a Busy month = bigger loot.*
- The map doesn't change.
- **Size of a big moment (sims):** a won attack moves the Net Worth gap by ~¥16,800 on average (loot ~¥6,100 + two closed months), and ~4.6 gang members are lost per fight.
- **Takeover** (win the business): from month 13, see §11.8 (v3.4).

### 11.5 Townspeople rule
- Attacking a **Village block** costs the attacker **−10 Trust extra**; any business or Shops target sharing a side with a Village block costs **−2 extra**.
- In the sims, Village and Shops attacks are **almost never worth it** (a Village fee is ~¥400 a month). That is intended: you can hurt the town, but it's usually a bad deal.

### 11.6 Simulation result (Nov 10, v11_sim, v13 data, varied habits)
2,000 mirror games (rival vs rival) + 1,000 games per player style against the rival:

| Player style | Player wins | Fights / game |
|---|---|---|
| Mirror (first mover) | **50.5%** | 3.0 (1.5 per family; 88% of games have one) |
| Peaceful (never keeps a free gang member) | 43.7% | 2.0 (all by the rival) |
| Guarded (keeps 2 free, never attacks) | 46.9% | 0 |
| Attacker (attacks, no free gang members) | 37.3% | 4.9 |
| Attacker + 2 free | 44.4% | 2.3 |
| Adaptive (matches the rival, attacks when it's weak) | 51.9% | 3.0 |
| Bait (holds 5 free to make the rival pay) | 39.3% | 0 |

- **No free gang members invites attacks; attacking pays only if you also defend; reading the rival is best by a small margin.** No fixed style dominates.
- Almost all attacks hit **entertainment venues and gambling dens**; stalls, restaurants and Villages are never worth it.
- **Police raids 0.39 per family** (0.55 without fights: attacked businesses close and make no Suspicion). Bankruptcies 0%.
- Fights slow the land race: the **whole town** is 90% owned ~month 13.5 (12.4 without fights). *(v3.1 wording fix: this number is the whole town, not only Empty spaces.)*
- *History:* the Nov 6 results (v1.x economy, 0.75 defense, injuries) are no longer valid. With the rules as first written on the v2.4 economy the rival attacked ~9 times a game.

### 11.7 After the playtest review (v3.1, Nov 14, v13_sim, v14 data)
- **Fight numbers are unchanged.** Loosening them was tested and made attacking dominant (an attacking style won 70–87%).
- **With the early lock and rival v2:** 0.9–2.8 fights a game against strong play, and the rival starts most of them. Before, a player who kept 2 free gang members was never attacked.
- **A little attacking helps, a lot loses:** styles forced to attack 3–5 times a game win clearly less than the same styles attacking once or twice.
- The table in §11.6 is the v3.0 result against the old rival (tier 1 habits, no lock) and is kept for reference.

### 11.8 Takeover (v3.4)
- **When:** from **month 13**, on an **open business** of the other family. Village and Shops attacks always just close (§11.4).
- **Choice when ordering:** **Take it** or **Just close it**. Everything else (fighters, ¥200 each, win chance, Suspicion, Trust, losses, loot) is the same as any attack.
- **If a "Take it" attack is won:**
  - The block and its business **change owner**: land book value and 70% business value move to the attacker's Net Worth.
  - The defender's staff on it become **free** gang members (still paid). The defender keeps the income already paid this month.
  - The attacker's **surviving fighters staff it at once** if there are enough; otherwise it waits "Ready · needs N" (staff it like any business).
  - **This month it pays neither family; from next month it earns for its new owner.** The attacker also gets this month's loot, as with any won attack.
  - It is not closed: from next month it can be attacked (and taken back) like any business.
- **If it is lost:** the usual losses; nothing changes hands.
- **The rival** orders "Take it" only from **tier 5** (§10.1).
- *Why so late:* a taken den is worth ~¥100k+ to the Net Worth gap when it happens early (the attacker gains the income, the defender loses it). Fees, a smaller business on takeover, a 70% win-chance floor or a fair price paid to the owner did not stop the snowball (first-timers 0–4% at tier 3). From month 13 the prize is about ¥40–50k: big enough to matter, too late to run away with the game. Players who keep no free gang members late are the ones who lose businesses: intended.
- *Not in v3.4:* taking Village/Shops blocks or the HQ; taking an Empty space.

## 12. Hidden Rules (for the player to discover)
- Low fees build Trust, and high Trust raises **all** income (up to +20%). Over 18 months this compounds: build Trust first, cash in later.
- Restaurants calm Suspicion; watched spaces are cheap but draw the police.
- Land booms whenever **anyone** buys; early land is worth more later, and selling turns that gain into cash (but every sale cools the market).
- Real estate makes you rich on paper, but cash can still run out.
- Villages quietly keep the police off your back (−1 Suspicion each per month), and the shopping street lifts every business you own (+5% per Shops block).
- **Buy land before the boom, hold it with a stall, convert it later** (+¥125): the strongest bots do exactly this. A stall left standing at the end is a wasted block.
- Grey blocks favour one business each: bars by the Port, restaurants by the Offices, stalls by the Factory.
- Gambling dens pay back fastest but draw attacks; zero, one or two dens are all viable.
- A visible pile of free gang members deters attacks; no free gang members invites them. Even **one** free gang member makes a big difference (1.5 Defense).
- Every fight you start makes the police look harder (+20, +30, +40…). A bribe buys you another attack.
- Attack in a Busy month: the loot is this month's real takings.
- Attacking the townspeople is possible, but they don't forget (−10 Trust).
- From month 13 an attack can **take** a business. Keep a few men home in the last months, or lose what you built.
- The Olympic contract pays only if you have ¥20,000 in month 13: decide in month 11 whether to save or build.

## 13. 10-Second Hesitation Moments
- *"Month 4: the venue is unlocked. Spend almost all my cash on it and earn nothing for 2 months?"*
- *"Raise fees to overtake the rival in the final month? Trust will drop to 15."*
- *"Build a gambling den on a watched space because it's cheap?"*
- *"Convert my stall into a bar? This block earns nothing for a month."*
- *"Sell D3 for ¥4,200 to afford the den now, or keep it while prices rise?"*
- *"My bar is ready but I only have ¥600. Staff it now, or wait a month?"*
- *"Grab the last Empty space, or the Shops block that lifts all my businesses?"*
- *"Attack their gambling den? 64% chance with 10 men, but if I lose, 5 of them are gone for good."*
- *"They just hired 6 men. Are they coming for my venue? Hire 2 more, or bet they won't attack?"*
- *"A third attack means +40 Suspicion. Bribe first, or wait?"*
- *"Their Village is guarded by one man. Easy loot, but −14 Trust…"*
- *"Month 13: take their den (it's mine for 5 months), or just close it and keep my men safe?"*
- *"Save ¥20,000 for the Olympic contract, or build one more bar now?"*

## 14. Win / Lose
- **Win:** after 18 months, your Net Worth is higher than the rival's.
- **Early win (optional):** the rival goes bankrupt or loses its HQ.
- **Instant loss:** cash below ¥0 at End month (you are warned first) · Trust = 0 · you lose your HQ.
- **Suspicion 100:** police raid takes your most suspicious open business; Suspicion resets to 50.

### 14.1 Police raid rules
- **Which business:** the one with the highest Suspicion per month, **including** the ×1.5 on watched spaces. Tie → the **most recently built** one is lost.
- **Only open (staffed) businesses** can be raided (they're the only ones making Suspicion); businesses under construction, waiting for staff, or **closed by an attack** (v3.0) are safe.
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
| **2. Fights + depth** | Hard decisions | Visible rival strength, free-gang member squads, **Attack** (v3.0, then called Raid: losses for good, rising Suspicion, Village/Shops targets), rival fight behavior · then **Takeover**, event cards, adjacency rules, upgrade cards (pick 1 of 3) |
| **3. Polish** | Beautiful and alive | Final Showa-style art, walking characters replacing the dots, smoother animation, sound, (optional) AI-written short dialogue, **2-player mode: a friend plays the rival family** |

**Each stage must be playtested and fun before moving to the next.** Stage 1 is finished and playtested (R3). Stage 2 is built as milestones **S1** (fight engine + tests), **S2** (rival fights + balance) and **S3** (screens), then playtested before Takeover or event cards. **v3.1:** playtested Nov 11–13; milestone **S4** = playtest fixes + early lock + rival v2 (tiers, rank, attack rule), then a short re-playtest with a first-timer, then Stage 3. Stage 2 "depth" (Takeover, event cards, adjacency, upgrade cards) stays parked. **v3.4:** Takeover (from month 13) and one shared offer are milestone **S6a**; hidden free gang members tested and parked.

## 18. Known Issues From Testing
**Step 5 (v3.4, Dec 1, Checkpoint 9, `Simulations/v15_sim`):**
- **Hidden free gang members** (a range instead of the number, rival guesses from it): fewer fights, not more. Rival attacks on the designer-style bot at tier 6 0.56 → 0.33 a game (range ±2); a bold rival attacks 0.98 a game but wins 43% (was 54%). At ±2 the tier 1–3 rivals almost stop attacking (first-timers +14–18 points). Not adopted.
- **Takeover:** without limits the rival takes ~2 businesses a game from players with no free men (first-timer models 42% → 1% at tier 3). Fee 50%, downgrade, 70% chance floor, "bar or smaller", fair price paid to the owner: all still 0–4% at tier 3. From month 10: 20%. From month 13 with tiers 1–4 close-only: unchanged for first-timers.
- **Offer:** a ¥20k offer in month 13 is taken by every planning bot (they save in months 11–12), and nobody sells for it. A ¥60k offer in month 14 makes bots sell 1–3 blocks and **lose** (designer style tier 6 38% → 31%): the sold land goes back on the market and the rival buys it (+1.2 blocks); even with a developer taking it off the market they lose ~6 points. Offer in month 11 disturbs the build-out (designer style tier 1 90% → 80%).
- **Limits:** bots don't keep extra men home in months 13–18 against takeovers (humans will: expect fewer takeovers); the offer's bot habit is simple.

**Step 4 (v3.3, Nov 28, Checkpoint 8):** stall buffs (Factory ×2–4, stall street +¥200/400, +1/+2 Trust a month) all strengthened the tier-1/2 rival (5–6 stalls a game) and hurt first-timers (up to −48 points); none made stalls less compulsory. Light grey-block bonus Gb: within ±5 points per row; pool of 6 strong styles (3,600 games): first mover 51.9% → 50.7% at −¥2,200; the family with more grey-matched businesses wins 52% → 58%; style spread 20 → 17 points. Stall on your Village (parked) not built.

**S4 playtests (v3.2, Nov 20–28):** designer 4 games at tiers 5–6 (won 2 of 2 at tier 5, lost 2 of 2 at tier 6, ~10 min a game, 0 police raids); 3 first-timers all lost their first game (tier 1): they didn't know how to play, nobody read How to play, Recruit and Suspicion were found late, some only attacked. Full notes: Playtest Notes S4 (designer and tester).
- **Designer-style bot (Checkpoint 6):** wins 54% at tier 5 and 49% at tier 6, like the designer. Keeping free gang members **early** is what costs (strong bot with 6 free from month 3: 57% → 7%; from month 11: 51%). Low fees cost almost nothing with High fees in month 18. More dens need Suspicion care (restaurants + bribe before a raid). The bot can't match the designer's 0 police raids (~0.5 a game).
- **Rival fixes (Checkpoint 7):** see §10.1. Fights against strong play stay 1.4–2.2 a game (target 2–4 only reached at tier 4).
- **Sim-only bug fixed:** the design sim added an attack's Suspicion at once, which could halve Shops rent after the cash was spent (rare rival "bankruptcies" once the rival owned Shops). Fixed in `v14_sim` behind `simFixAttackerIncome`; the game already does it right. Balance targets v15 use the fix (they now match the game on tiers 1–3).
- **Still open:** police raids are easy to avoid for a skilled player · ~~street stall has no role (Step 4)~~ → v3.3 shows its role · free gang members fully visible, war chest deters too well (Step 5: hiding tested, no help; Takeover adds late fights) · selling has no reason (Step 5: still none, on purpose), last months have little to do (Step 5: Takeover + offer) · ~~Port/Offices have no function~~ → v3.3 grey-block bonus.

**Stage 2 playtest review (v3.1, Nov 11–14):** full results in Exploration Checkpoints 1–5 and Sim Report v12.
- **Playtest (designer + 1 player, Nov 11–13):** under 20 minutes a game, no crashes. The designer won every game (about ¥300k vs ¥180–220k) by spending everything early, opening with a venue in month 1, building dens late and attacking with a large hired force. The rival finished with stalls and bars only.
- **The old rival lost on economy, not on fights:** a searched peaceful style beat it 97.7% of the time; the cash reserve (2 months) was the main cause. A player with 2 or more free gang members was never attacked.
- **Today's ¥850 head start was not fair among strong styles** (first mover 62.7%). Fairness is now measured with a pool of different styles playing each other from both seats, not with the rival against itself.
- **Tested and not chosen:** taking turns to move first (fair with equal cash under the old rules, but not wanted) · a land cap in the first months (not wanted: extra rule) · locking bars too (one build, High fees + restaurants + venues, beat every other strong style 76–97%) · a tier ladder "needs an open business of the tier below" (turns into constant attacks: hitting your only bar blocks your venue) · lower start cash alone (fewer close games) · "the rival eases off when ahead" as the newcomer tool (a slow-start style won ~90%) · looser fight numbers (attacking becomes dominant).
- **Chosen:** venue from month 4, den from month 6, bars free, no demolition month; rival v2 with six tiers and a rank; head start per tier.
- **Known weak points:** the step from tier 3 to tier 4 is steep · first-timer results are from model players, not people · bots undervalue dens, so the designer's den + attack style is not represented · venues and dens are rarer than before in the sims (about 1.2 per family, was 2.0) · the head start is large and sensitive (±¥50 ≈ ±4 points) · the top tier charges High fees all game and never buys Villages: check that this reads well.
- **Still not reproduced:** the designer's ¥221k rival. No bot manages Suspicion well enough to play 4 dens.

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
1. ~~Extra Trust cost for fights on village blocks~~ → v3.0: attacking a Village −10, next to a Village −2.
2. ~~Allow pulling guards off blocks to fight?~~ → v3.0: not in Stage 2 v1.
3. *(Playtest)* Do players understand payday, and notice the payday warning in time?
4. *(Playtest)* Do players leave free gang members idle, and do they find Dismiss?
5. *(Playtest)* Is the rival too strong for a first game? If so, use `maxActionsPerMonth` as an Easy mode.
6. *(Playtest, v2.2)* Do players notice "ready to open, needs staff", or do businesses sit unstaffed?
7. *(Playtest, v2.2)* Do players use selling and converting, and understand why Net Worth rises when anyone buys land?
8. *(Playtest, v2.2)* Is 18 months too long for a first game (target ≤ 40 min)? Does the second half stay interesting once the town is full (Empty spaces run out ~month 12)?
10. *(Playtest, v2.4)* Do players notice and value the Village (−1 Suspicion) and Shops (+5% business income) effects?
9. ~~Stage 2: how does Takeover work on an unguarded empty space?~~ → v3.4: Takeover is for open businesses only, from month 13 (§11.8).
11. *(Playtest, v3.0)* Are fights big moments, or noise? About 3 a game: too many, too few?
12. *(Playtest, v3.0)* Does a first-time player understand that one free gang member protects them? Is being attacked twice a game harsh?
13. *(Playtest, v3.0)* Is rising Suspicion clear before confirming ("This attack: +30 Suspicion")? Do players bribe to keep fighting?
14. *(Playtest, v3.0)* Does anyone attack a Village, and does the Trust hit feel fair?
15. *(Playtest, v3.0)* Does the rival feel fair in fights (it strikes back, it attacks when it is worth it)?
16. *(Re-playtest, v3.1)* Does a first-timer win some games at tiers 1–2, and does the rank settle where games are close?
17. *(Re-playtest, v3.1)* Is the early lock clear ("Available from month 4"), and does the opening still offer a real choice (bar, restaurant, stall, land)?
18. *(Re-playtest, v3.1)* Does the top-tier rival feel like a rival, not a machine (High fees all game, no Villages)?
19. *(Re-playtest, v3.1)* Can the designer still beat tier 6 every game with dens + attacks? If yes, the rival needs den and Suspicion habits the bots could not test.

20. *(Re-playtest, v3.2)* A big war chest keeps the top rival from attacking (1.5 Defense per free man on every block). Is that fine, or should Step 5 change the rule (hidden free gang members, Takeover)? → v3.4: hiding didn't help; Takeover from month 13 gives a reason to attack late.
21. *(Re-playtest, v3.2)* Do first-timers finish the guided months without help and know what Recruit, Staff, Suspicion and Trust do afterwards?
22. *(Re-playtest, v3.2)* Does the designer's rank now settle at 4–5, and does the top rival feel like a rival (Shops, late attacks)?

23. *(Playtest, v3.3)* Do players use stalls as stepping stones once the build panel says "upgrade later +¥125"? Do they notice the grey-block badges?

24. *(Playtest, v3.4)* Do months 13–18 feel like a real fight now? Does anyone take a business, and does losing one feel fair (you could see it coming)?
25. *(Playtest, v3.4)* Is "Take it / Just close it" clear in the Fight panel? Do players keep men home late?
26. *(Playtest, v3.4)* Do players notice the Olympic contract in month 11 and plan for it? Is +¥10,000 worth the trouble, or should it pay more?
27. *(Playtest, v3.4)* Does the designer's rank still settle at 4–5 with Takeover at tiers 5–6?

## 20. Parking Lot (ideas for after MVP)
- Takeover of village/shop blocks; HQ assault rules
- Scouting / hidden information (v3.4: hiding free gang members as a range tested: fewer fights; revisit only with a scouting action that reveals the number)
- Takeover before month 13 or of Village/Shops/HQ; more than one late-game offer; a contested offer (sealed bid)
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
1. **Payday (start of month):** each family receives this month's income and pays all salaries (v3.4: + contract payments, §6.8).
   - Income = (village blocks × fee + shop blocks × rent [halved if last month's Suspicion > 70] + every **open (staffed)** business × demand × 1.3 on bonus spaces × (1 + 5% × Shops blocks owned)) × Trust effect from last month's Trust.
2. **Rival first?** If the rival moves first, it acts now (staffs ready businesses first; same payday and cash rules; it plays the habits of the current rival tier, §10.1).
   **Street Report:** demand roll, the rival's moves (its fight order stays secret), Suspicion, Trust, land boom, turn order, **businesses ready to open**, and the payday warning if cash is below ¥0. **v3.4:** from month 11 the coming offer (§6.8); in month 13 the offer itself.
3. **Planning:** buy or sell blocks, build or convert, staff, recruit (¥300 + first salary), dismiss, set fees, bribe, **order an attack** (secret; ¥200 per fighter paid now; from month 3; 1 per month; from month 13 on a business: Take it or Just close it), **take the offer** (month 13, v3.4). v3.1: a venue can be started from month 4, a den from month 6. Each purchase needs cash in hand. A block bought or a business staffed pays at once; fee changes, dismissals, staffing, sales and converts recalculate payday (income already paid for a sold or converted business is kept).
4. **End month.** The rival acts if it moves second, so its new businesses appear in the animation → **fights resolve** (first mover's first; §11; a won Takeover changes the owner at once, §11.8) → Street Life animation. If cash is still below ¥0 at End month, the month still finishes (rival turn if second, Street Life, Month Report), then the **Bankrupt** screen appears.
5. **Suspicion:** last + open businesses (×1.5 on watched spaces, only when going up) − 1 per open Village block owned + **fight Suspicion** (attacker +20/+30/…, defender +5) − 5 cooling − 25 per bribe. At 100: raid (§14.1), then Suspicion → 50.
6. **Trust:** last + this month's build effects (incl. converts) + open businesses' monthly Trust + open village blocks × fee-level Trust − **fight Trust** (attacker).
7. **Land value:** book value × 1.02 + land bought this month (per block, so a sold block's book value can be removed); business value = 70% of build cost.
8. **Net Worth** = cash + book land (Village, Shops, HQ) + **Empty spaces at sale value** + business value + contract payments still to come (v3.4) → Month Report. Check losses: cash below ¥0 (Bankrupt), Trust 0, HQ lost. After month 18: End screen.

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
- **Block panel, rival block (open business, guarded Village/Shops):** **Attack…** button → Fight panel. Closed/unstaffed blocks show why they can't be attacked.
- **Fight panel:** target, its staff/guards + their free gang members = **Defense**; a fighter slider (hire missing, ¥400 each); **Win chance now: X%** (big, coloured); cost line "¥200 × N · Suspicion +30 (your 2nd fight) · Trust −4 (−2 next to a Village)"; if you win: "loot ~¥X, closed 2 months"; expected losses both sides; a note "Secret until Street Life · they may still hire".
- **Street Life:** a short fight moment on the target block, then a banner "Attack on D2: WON · loot ¥6,100 · bar closed until month 9 · you lost 1, they lost 3".
- **Month Report:** a Fight card (both families' fights, losses, loot, closures) and the Suspicion/Trust why-lines ("+30 attack", "−4 attack").
- **Map tiles:** closed blocks show a **"Closed · until month N"** badge; blocks that lost staff show "Ready · needs N".
- **Gang tab:** "Lost in fights" count this game; a hint "1 free gang member = +1.5 Defense on every block".
- **Police tab:** "Your fights this game: N · next fight +X Suspicion".

**v3.1 additions (milestone S4):**
- **Word:** "Attack" for gang fights on every button, panel, banner and report ("Attack…", "Attack on D2"). "Police raid" unchanged.
- **Fight banners:** when you are attacked: "Rival attacked your Bar (D2): **YOU DEFENDED** · you lost 1, they lost 3" or "**YOU LOST** · Bar closed until month 9". The banner must not cover the top map row.
- **Top bar:** "Suspicion 14 (−6/mo)", "Trust 55 (+3/mo)" with a tooltip breakdown; a warning when **next month's projected Suspicion** reaches 100 ("Suspicion 62 → next month ~104 ⚠ police raid").
- **Build panel:** locked types show "Available from month 4" (venue) / "month 6" (den) and can't be chosen (also as a convert target); each business shows "Pays back in ~N months on land you own".
- **Convert:** the new opening month no longer includes a demolition month.
- **Staff all** button (Street Report + Property tab): staffs every ready business from free gang members, hires the rest, shows "leaves you N free" before confirming.
- **Gang tab:** the recruit stepper resets to 1 after recruiting and shows "You'll have N (X free)".
- **Rival panel:** "Rival rank N of 6"; "⚠ Rival hired 3 free men this month".
- **Coin flip:** the starting amounts and the "Going first costs ¥X" line use the current tier.
- **Map tiles:** a closed business shows "Closed · until month N" (not "Under construction"); if N is after the last month: "Closed for the rest of the game".
- **Layout:** the map scales to the window height, the side panel scrolls inside, End month is always visible.
- **End screen:** "Rival rank: 2 → 3" after a win, "3 → 2" after a loss.

**v3.2 additions (milestones S5a, built, and S5b):**
- **S5a (built, `docs/S5a_guide_spec.md`, `docs/S5a_report.md`):** guided first game (Old Boss bubble + teal arrow, steps done by game state, Skip guide, Title "Guide me", "has finished a game" flag), 11 one-time tips, colour code (you indigo, rival vermilion, money in green, money out red, Trust gold, Suspicion purple, fight dark red ⚔, guide teal; never colour alone), result preview on every confirm and in the top bar, rival turn replay + "NEW" dots, "+ Recruit" in the top bar, meters pulse on change, grey blocks "Customers: Workers / Sailors / Salarymen", How to play "The short version" + "Rules in full", "Reset guide and tips" link (playtests).
- **S5b:** the guide bubble sits over the Key strip (not map row 5) · Street Life "Workers" dots brown `#8A5A2B` (vermilion = rival only) · rival chip: **"Rival hired 10 men · its Defense +15 on every block"** (number = hires × `fights.response`; the old "⚠ Rival has 2 more free men" line for a rise without hiring stays, with the same Defense note).

**v3.3 additions (milestone S5c):**
- **Map tiles:** an Empty space next to a matching grey block shows a badge **"×1.2 bar"** / **"×1.2 restaurant"** / **"×1.5 stall"** (next to the existing ×1.3 / Suspicion ×1.5 badges); the grey block's "?" tip: "Customers: Sailors · bars next door earn ×1.2" (Workers · stalls ×1.5; Salarymen · restaurants ×1.2).
- **Build / Convert rows:** "about ¥X a month" includes the grey-block bonus on that block; a row that gets it shows "×1.2 Port".
- **Stall row:** **"Cheap now, upgrade later: converting costs only +¥125"** (25% × the stall's build cost, from the data) replaces "Pays back in ~N months" for the stall.
- **Guide (S5a step 3):** after the bar, if you own another Empty space you can't build a bar on: "Put a stall here for now. Upgrade it later for +¥125."
- **One-time tip:** from month 10, if you own 2+ stalls: "Stalls are a start, not an end. Convert them while there's time."
- **Month Report:** a business line with the grey bonus shows "×1.2 port" like "×1.3 bonus".
- **How to play (Rules in full):** one line on grey blocks; the stall line says "a cheap start you can upgrade later".

**v3.4 additions (milestone S6a):**
- **Fight panel, business target, from month 13:** two choices **Take it** / **Just close it** (default Take it). Take it shows: "If you win: the Bar is yours from next month · needs 2 staff (your surviving fighters)". Before month 13 a grey line: "From month 13 you can take it."
- **Win banner:** "Attack on D2: WON · the Bar is yours from month 15 · loot ¥X · you lost 1, they lost 3". When the rival takes yours: "Rival took your Bar (D2) · your 2 staff are now free". Rival replay chip: "Rival took your Bar on D2".
- **Map tiles:** a taken business shows the new owner's colours at once with "Taken · opens month N" (or "Ready · needs N" if short of staff).
- **Street Report:** from month 11 a card **"Coming in month 13: Olympic construction contract · ¥20,000 → ¥6,000 a month, months 14–18 (+¥10,000)"**; in month 13 the card has **Take contract · ¥20,000** with the result preview ("¥24,300 → ¥4,300 · +¥6,000 a month · Net Worth +¥10,000"); disabled with "Need ¥20,000 in cash" if short. After month 13: "You have / don't have the contract".
- **Rival:** its replay shows "Rival took the Olympic contract".
- **Month Report:** income line "Olympic contract +¥6,000 (4 left)". **Property tab:** the contract with payments left.
- **One-time tips:** month 11 "Big chance in month 13: keep ¥20,000 if you want it." · month 13 (first time): "From now on an attack can take a business. Keep some men home."
- **How to play (Rules in full):** two lines: Takeover from month 13; the Olympic contract.
- All numbers from the data (`takeover`, `opportunities`).
