# Ninkyō 任俠 — Simulation Report v10.1 (playtest changes)
*Nov 9, 2026 · builds on data v9 / GDD v2.1 · v10.1 corrects one number in v10 (identical-bot balance, see the box below) · decisions taken: Set 1, the 3 fixes, rival reserve 2 → Numbers v10, GDD v2.2*

> **Correction (v10.1).** v10 said identical bots give the first mover **47.9%** with Set 1. That number was the *player's* win rate, not the first mover's. The real identical-bot first-mover rate is **31.7%**, and there is a cliff: **30.8% at ¥11,200 → 71.3% at ¥11,250** (600 games each). No head start makes identical bots fair. The varied-habits result (**50.0% at ¥11,150**) is correct and is now the pass/fail balance check. `npm run balance` must add varied habits, or it will report Set 1 as unbalanced.
>
> **Also new in v10.1:** the numbers sheet v10 was built and checked. Its 18-month Honest/Greedy sims now apply police raids, and the engine copy matches them **exactly** (0.000% difference, all 36 months).

## 1. Summary
- **All 5 playtest ideas work**, but only together with a few number changes and **3 rule fixes** that the sims found (§4).
- **Recommended: Set 1 (18 months)** (§5):
  - The first mover wins **50.0%**.
  - The town is 90% owned by about **month 14** and full at about **month 16**.
  - Gambling dens and converting are now real choices, and no strategy dominates.
- **Shorter option: Set 2 (15 months)**, about 30 min for a first-time player, which keeps the Definition of Done target. But converting is barely used there.
- **Needs your decision:** which set to use, the rival's difficulty (§6), and whether to accept the 3 rule fixes.

## 2. How this was tested
- **Not a Python copy.** The sims run on a copy of the **game's own engine** (`ninkyo-game/src/engine`), with each new rule as an on/off switch.
- **Gate passed** with every switch off:
  - All 1,000 balance games are identical to the shipped game, game by game (first mover 51.1%, town fills month 11.5).
  - Honest ¥93,627 and Greedy ¥79,735 match the sheet.
- **Rule checks:** 16 pass, including 200 random 18-month games with every new rule on and 0 rule problems.
- **Size:** over 150,000 games in total.
  - Each balance number is from 1,000–2,000 games, so ±2–3% is normal luck.
  - Each strategy result is from 500–1,000 games.

## 3. The new rules as simulated
| Rule | As simulated |
|---|---|
| **Sell land** | Only Empty spaces, with or without a business. The market drops first, then you get the current price −3% agent fee. A business on the block is lost; you get the land price only. Guards and staff become free. Selling in the month you bought is allowed. The rival never sells. |
| **How much the market drops** | A sale **undoes exactly one purchase's boom** (prices ÷ 1.09). See fix 1 in §4. |
| **Convert a business** | Pay the new business's full build cost plus a **demolition fee of 25% of the old build cost**. The old business is lost (its 70% value leaves Net Worth). **1 month of demolition**, then normal build time. Downgrades are allowed. This month's income from the old business is kept. |
| **No guard on empty land** | An Empty space with no business, or a business still under construction, needs 0 gang members. |
| **Staff on opening** | Building hires nobody. When the business is ready it needs its staff. Until it's staffed it earns nothing and makes no Suspicion. Staffing pays at once (the one earning rule). |
| **18 months** | Set 1. Set 2 = 15 months. |

## 4. Findings
**F1. In v9 the rival never builds a gambling den.** Mirror matches, v9 numbers: **0.00 dens** and 0.05 venues per family per game. This confirms your playtest feeling.

**F2. Each rule on its own** (12 months, v9 numbers, 1,000 games):

| Setup | First mover wins | Town fills | Dens / family | Converts / family |
|---|---|---|---|---|
| v9 | 51.1% | month 11.5 | 0.00 | 0 |
| + convert | 48.8% | 11.5 | 0.00 | 0.54 |
| + no guard on empty land | 37.2% | 11.5 | 0.00 | 0 |
| + staff on opening | 37.4% | 11.4 | 0.00 | 0 |
| all 4 rules | **76.0%** | 11.3 | 0.02 | 0.51 |
| v9, 18 months | **72.5%** | 11.5 | 0.00 | 0 |
| all 4 rules, 18 months | **72.8%** | 11.8 | **3.36** | 6.35 |

18 months with the new rules finally gets dens built. **But every change breaks the turn-order balance, and the town still fills at month ~12.**

**F3. The land boom % decides when the town fills.** In a 320-setting random sweep, its correlation with the fill month was **+0.83**; nothing else came close (land price +0.24, start cash −0.20). 9% (was 5%) pushes the fill to about month 16 of 18.

**F4. The head-start balance is a knife-edge when both families play exactly the same script.** With identical bots, ¥100 more or less moves the first-mover result 14 points (51% → 65%). v9's 51.1% has the same weakness. When each bot gets slightly different habits per game (cash reserve 1.5–2.5 months, bribe at Suspicion 65–75, like two real players), the curve becomes smooth again: **v9 at ¥9,350 → 51.2%**, which confirms the current number. All balance numbers in this report use this "varied habits" method. With Set 1 numbers, identical bots have a cliff (31% → 71% between ¥11,200 and ¥11,250), so **`npm run balance` must use varied habits as its pass/fail number** (identical bots: info only).

**F5. ⚠️ Rule fix 1: the sale price exploit.**
- With a 9% boom and a 5% drop, buying and selling straight back made money (1.09 × 0.95 × 0.97 ≈ +0.4% per loop).
- **Fix:** a sale lowers prices by exactly what one purchase raised them. Buying and selling back then always costs exactly the 3% fee, whatever the boom.
- Selling still pays once someone else has bought since you: +5.7% after one other purchase at a 9% boom.

**F6. ⚠️ Rule fix 2: the last-month sell-off.**
- Net Worth counts land at the price paid +2% a month, but by month 18 market prices are several times higher. So selling every block in the last month (even blocks with a cheap stall on them) **won 84.5%** of games.
- **Fix:** count Empty spaces in Net Worth at **what they'd sell for today** (current price −3% fee). Village and Shops blocks stay at book value, since they can't be sold.
- After the fix, the same trick **loses (35.6%)**, and selling never raises Net Worth by itself. It also makes the hidden rule "rich on paper" real: Net Worth rises when the land booms.

**F7. Over 18 months, Low fees become very strong, and the rival never used them.**
- Against the v9 rival, Low fees won 70% and "Honest" 77%. The rival sat at Mid fees with Trust around 50 all game.
- At 12 months the same choice loses (3%), so this is a long-game effect: Trust compounds.
- **Fix (rival numbers only):** the rival goes High at Trust **≥95** (was 70) and Low while Trust **≤80** (was 30). In practice it builds Trust first, then cashes in. After this, no fee policy dominates.

**F8. ⚠️ Rule fix 3 (rival): no late builds.** The rival started businesses in months 16–18 that never paid back. A player who simply didn't do that won 63%. New rival rule: **don't start or convert a business that can't earn for at least 4 months** (convert: 3 months).

**F9. Gambling dens were too weak over 18 months.**
- At ¥12,000 and +15 Suspicion a month, "No dens" won 61–64%, because dens got raided before they paid off.
- **Den ¥10,000, +12 Suspicion a month** makes dens a fair choice: no dens 51.7%, max 1 den 47.7%, max 2 dens 49.0%, the rival's plan 49.5%.

**F10. Converting is worth it, but not automatic.**
- "Never convert" wins 44–46% with 1 month of demolition, and 39–41% with no demolition time. So the month of demolition makes it a real decision (your idea).
- The demolition fee hardly matters (25% of a stall's ¥500 is ¥125).
- Converting *instead of* buying land loses badly, which is a good lesson for players.

**F11. Speculation works as a tool, not as a strategy.**
- Bots that hold land unbuilt to sell later lose almost every game: an empty space earns nothing while a business pays back in about 4 months.
- Selling to raise cash is neutral (47.9%).
- No exploit remains: the best one-month loop found was −¥89.

**F12. A slow buyer is no longer punished.** One block a month wins 47.5% (in v9 it lost every game). This comes from no guards on empty land plus the longer game.

## 5. Recommended number sets
| Item | v9 | **Set 1 (18 months)** | Set 2 (15 months) |
|---|---|---|---|
| Months | 12 | **18** | 15 |
| Start cash | ¥10,000 | **¥12,000** | ¥12,000 |
| First mover starts with | ¥9,350 | **¥11,150** (head start ¥850) | ¥11,250 (¥750) |
| Empty space price | ¥1,000 | **¥1,500** | ¥1,500 |
| Land boom per block bought | 5% | **9%** | 7% |
| Gambling den build cost | ¥12,000 | **¥10,000** | ¥10,000 |
| Gambling den Suspicion / month | +15 | **+12** | +12 |
| Agent fee on sale | — | 3% | 3% |
| Demolition | — | 25% of old cost + 1 month | same |
| Rival fees: High at / Low at | Trust 70 / 30 | **95 / 80** | 95 / 80 |
| Rival: min. months for a new business | — | **4** (convert 3) | 4 (3) |
| Rival converts when the new business earns | — | ≥ 2× the old one | same |
| Everything else | — | unchanged | unchanged |

**Results** (varied habits, 2,000 games for Set 1, 800 for Set 2):

*Scripted solo sims in the sheet (18 months, raids applied): Honest ¥178,523 (1 raid), Greedy ¥166,313 (2 raids).*

| | v9 | **Set 1** | Set 2 |
|---|---|---|---|
| First mover wins | 51.2% | **50.0%** | 50.0% |
| Same, with identical bots (what `npm run balance` measures today) | 51.1% | **31.7%** (cliff: 30.8% at ¥11,200, 71.3% at ¥11,250) | not run |
| Town 90% owned by | month 10.0 | **month 13.9** | month 12.4 |
| Town completely full | month 11.5 | month 16.4 (86% of games) | month 13.5 (96%) |
| Converts per family | 0 | 1.7 | 0.3 |
| Gambling dens per family | 0.00 | 0.76 | 0.78 |
| Average Net Worth | ~¥90k | ~¥325k | ~¥228k |
| Games with a loss | 0% | 0% | 0% |
| First-time player, estimated | ~25 min | **~35–40 min** ⚠️ | ~30 min |
| You (experienced) | ~6 min | ~9 min | ~7.5 min |

### Set 1 strategy matrix (each strategy plays you, vs the Set 1 rival, 1,000 games)
| Strategy | Wins | Bankrupt |
|---|---|---|
| Rival's own plan (mirror) | 47.9% | 0% |
| Max 1 / 2 / 3 dens | 47.8 / 47.9 / 47.9% | 0% |
| Never convert | 44.0% | 0% |
| Slow buyer (1 block/month) | 47.5% | 0% |
| Sell land when it's worth 3× to fund building | 47.9% | 0% |
| Mid fees always (old rival habit) | 45.2% | 0% |
| Low fees always | 40.6% | 0% |
| Honest (Low fees, no dens) | 40.0% | 0% |
| Last-month land sell-off | 46.2% | 0% |
| Last-month sell-off incl. built blocks (the old exploit) | 35.6% | 0% |
| Converter (stalls everywhere, upgrade later) | 0.7% | 0% |
| Speculator (holds 3 empty spaces) | 0.0% | 0% |
| **Gambler (cash reserve 1 month)** | **74.0%** | **9.1%** |

## 6. Risks and open points
1. **The rival plays too safe** (cash reserve 2 months), so an aggressive player wins 74%, with a 9% bankruptcy risk.
   - With the rival at a 1.5-month reserve ("Hard"): the Gambler drops to 50.7% (6.5% bankrupt), a cautious player drops to 28.7%, dens rise to 1.0–1.2 per family, and the head start becomes ¥11,000 (49.9%).
   - **But Hard is fragile:** at ¥10,900 or less, 23–38% of games end in a bankruptcy.
   - Suggestion: keep **reserve 2 = Normal**, and offer **1.5 = Hard** later, together with the planned Easy mode.
2. **Dens per family are below 1 for the rival** (0.4–0.8). The target was "best plans build 1–2." Dens are now a fair choice, but the cautious rival rarely builds them. The Hard rival builds about 1.
3. **18 months breaks the "first game ≤ 30 min" target** (about 35–40 min). Either change the Definition of Done or pick Set 2. Set 2 keeps the time, but converting is barely used (0.3 per family).
4. **Net Worth at market value is a visible change.** Net Worth will jump when *anyone* buys land. The Month Report should explain it in one line ("Land boom: your empty spaces +¥X").
5. **The bots aren't humans.** The real test is the next playtest. After Claude Code builds the rules, `npm run balance` (with the varied habits added) is the final check.
6. **Not changed or tested:** map size and block counts, the Village/Shops prices, salaries, Trust ±20%, fights (Stage 2).

## 7. Decisions (taken Nov 9: Set 1 · the 3 fixes · rival reserve 2 = Normal · first game ≤ 40 min · regenerate the scripted plans)
1. **Set 1 (18 months) or Set 2 (15 months)?** My recommendation is Set 1, plus updating the playtime target in the Definition of Done.
2. **Accept the 3 rule fixes?** (sale undoes one boom · empty spaces at sale value in Net Worth · rival doesn't build late)
3. **Rival difficulty:** keep reserve 2 as Normal and plan 1.5 as Hard?
4. After your OK, as a separate step: **Numbers v10** (new file), re-export, **GDD v2.2**, an updated Rival tab and DoD, and a paste-ready Claude Code prompt. The prompt includes the varied-habits balance check and a per-block land value.

## 8. Files
- `Simulations/v10_sim/` holds the simulation copy of the engine plus scripts:
  - `scripts/lib.ts`: harness
  - `scripts/e1.ts`, `e3*.ts`, `e4*.ts`: experiments
  - `scripts/hs2.ts`: head-start tuning
  - `scripts/ruletests.ts`: rule checks
  - `configs/`: Set 1 / Set 2 settings
- Run with `npx tsx scripts/<file>.ts` after `npm install`. This is a reference for Claude Code, not the game.
