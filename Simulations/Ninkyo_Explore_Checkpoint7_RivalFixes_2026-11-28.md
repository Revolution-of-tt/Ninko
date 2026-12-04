# Ninkyō — Exploration Checkpoint 7: rival fixes for tiers 4–6 (Step 3 of the post-S4 plan)
*Nov 28, 2026 · engine `Simulations/v14_sim` · data `Numbers/export_v14` (unchanged) · nothing in the game changed · proposal waits for Tata's OK*

## 1. Result in one line
Two habit changes, **"Shops first from month 8"** and **"attack whenever it pays, plus a late push from month 13"**, fix "never buys Shops" and add late fights. They also make the top tier clearly harder: your-style bot **54% → 41%** at tier 6. Attacks against a big war chest stay rare, and that's the rule working as designed (§3).

## 2. The proposal ("K"), tiers 4–6 only (tiers 1–3 untouched)
| Habit | Today (v14) | Proposal K |
|---|---|---|
| Buying order | Empty spaces, then Shops (only when no Empty space is left), never Villages | Same, but **from month 8 Shops come first** |
| When it may attack | Only when you have ≤ 4 free gang members (tier 4: ≤ 2) | **Whenever its usual test passes** (65% win chance it can reach against your real Defense, gain covers the cost) |
| Months 13–18 | Same as before | **Late push:** 60% win chance enough, gain ≥ 0.7× cost, up to 30 fighters, Suspicion cap 75 |
New data keys (all optional): `eco.shopsFrom`, `fight.late` (`from`, `minChance`, `minEdge`, `maxSuspicion`, `maxFighters`); `fight.weakAt` set to 99.

## 3. Why the rival rarely attacks you (the important finding)
- Against your style (8 free gang members) one free gang member adds 1.5 Defense **on every block**: a den is defended by 4 + 12 = 16. A 65% attack needs 20+ fighters.
- Removing the "≤ 4 free" gate alone changes **nothing** at tiers 5–6: there was never a good attack to make.
- A **bolder** rival (55%, up to 30 fighters, cheaper) **loses more** (your bot 54% → 59%). Attacking a big war chest is a bad deal, for the rival as for the bots in Sim Report v12.
- So "more rival attacks" can't come from rival habits without making the rival weaker. It needs a **rule** change, which is Step 5's job: hidden free gang members (the rival can't read your chest exactly, you can't either), or Takeover (a won attack is worth much more).

## 4. Results (300 unseen games per row; sim fix §5 on)
Player win %, export v14 → proposal K:
| Player style | Tier 4 | Tier 5 | Tier 6 |
|---|---|---|---|
| **Tata v2 + Shops from m8** (closest to you) | 75 → 70 | 57 → 49 | **54 → 41** |
| Tata v2 | 68 → 65 | 58 → 45 | 53 → 39 |
| Strong v3 / z3b / xr2b / L46_3 | 74/59/46/45 → 74/62/48/44 | 51/52/37/40 → 43/51/33/35 | 48/49/33/32 → 41/47/27/29 |
| Careful + 3 free | 7 → 7 | 4 → 3 | 3 → 2 |
| First-timer models A–D | 12/17/2/2 → 12/14/1/1 | 6/12/2/1 → 4/9/1/1 | 4/10/1/1 → 2/7/1/0 |

| Check | Export v14 | K | Target |
|---|---|---|---|
| Rival buys Shops (vs your Shops-m8 style) | 0.0 of 2 | **1.5** | some games ✓ |
| Rival attacks on your style, a game | 0.3 (none after month 12) | **0.6** (0.4 in months 13–18) | more ✓ |
| Fights a game vs strong/your styles | T4 1.7 · T5 1.2 · T6 1.2 | T4 2.2 · T5 1.4 · T6 1.5 | 2–4: only T4 ✗ |
| Your style at tier 6 | 54% | 41% | 40–60% ✓ (low edge) |
| Rival losses | 0 | 0 | 0 ✓ |
| Tiers 1–3 | — | unchanged | ✓ |

**What it means for you:** the top two tiers get about 8–13 points harder for your style. Your rank would likely settle at **4–5 instead of 5–6**. The tier 3 → 4 cliff (Handoff v7 §E1) stays as it is.

## 5. Sim-only bug found and fixed (switch)
Two rival "bankruptcies" (1 game in 300) came from the known sim difference (HOW_TO_RUN, S4b): the sim adds an attack's Suspicion at once, so Shops rent could be halved after the cash was spent. The game does it at month end. Now that the rival owns Shops more often, it showed up. **Fixed in v14_sim behind `simFixAttackerIncome`** (attacker keeps income already paid, like the defender). With the fix: rival losses 0. Off by default, so old results are identical (gates: ladder at tier 6 same numbers · `plancheck` 0.000%). **Nothing to change in the game.**

## 6. Other Step 3 items
- **"⚠ Rival hired 10 free men" chip:** those hires are its **defence** (it keeps half your free count), not an attack build-up. Proposed wording: **"Rival hired 10 men · its Defense +15 on every block"**. It's true and useful, and doesn't promise an attack. (Goes into the S5b prompt.)
- **Police pressure (your 0 raids):** not done. No rival habit changes your own Suspicion. A rule idea for later (e.g. the rival "tips off the police", GDD §9 hidden rule) belongs with Step 5.
- **Small S5a follow-ups** for the S5b prompt: guide bubble over the Key strip, not map row 5; Worker dots brown `#8A5A2B`.

## 7. Decision for Tata
1. **Take K for tiers 4–6** (harder top, Shops contested, late fights), or
2. **K-lite:** late push for tiers 4–6, Shops from month 8 **only at tier 6** (softer; needs one more sim run), or
3. Keep v14 habits and solve attacks with rules in Step 5.
Then: Numbers v15 (sheet → export → `rivalTiers`), S5b prompt (rival keys + chip wording + S5a follow-ups), and `npm run balance` targets v15.

## 8. Files (v14_sim)
`src/engine/rival.ts` (`shopsFrom`, `shopsExtraReserve`, buy order `bonusThenShops`) · `src/engine/fights.ts` (`late`, `simFixAttackerIncome`) · `scripts/hstep3.ts` (rival variants vs ladder; `SEED`, `FIX=1`) · `scripts/hrlost.ts` (rival loss finder) · `results/step3_v1.json`, `step3_v2.json`, `step3_final.json` (variants) · `results/ladder_step3.json` · `results/tata_v2S.json` · `results/step3_0_fix.txt`, `step3_K_fix.txt` (final tables)
