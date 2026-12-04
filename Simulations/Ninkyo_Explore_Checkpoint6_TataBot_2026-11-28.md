# Ninkyō — Exploration Checkpoint 6: "Tata v2" bot (Step 2 of the post-S4 plan)
*Nov 28, 2026 · engine `Simulations/v14_sim` (new copy of v13_sim; v13_sim unchanged) · data `Numbers/export_v14` (unchanged) · nothing in the game changed*

## 1. Result in one line
**Tata v2** plays like the designer did in the S4 playtest and wins **54% against tier 5 and 49% against tier 6** (500 unseen games each). The designer's 4 games: 2 of 2 at tier 5, 0 of 2 at tier 6. So the bot's rank would also settle at 5–6. From now on it is the benchmark for every rival and rule change.

## 2. Bot vs the designer's playtest
| | Designer, 4 games (S4 notes) | Tata v2, tiers 5–6 (500 games each) |
|---|---|---|
| Win % | T5 2/2 · T6 0/2 | T5 54% · T6 49% |
| Final Net Worth (you / rival) | ¥292–340k / ¥285–346k | ¥342–345k / ¥337–340k |
| Fees / Trust at the end | Low, Trust 60–100 | Low (High in month 18), Trust ~92 |
| Dens | 2–4 | 2.3 |
| Gang members / free at the end | 35–47 / 3–15 | 38 / 8 |
| Stalls | none | none |
| Attacks started (you / rival) | ~0.25 / ~0.75 a game | 0.6 / 0.2 a game |
| Police raids | **0** | 0.48 a game |
- **Close match** on wins, Net Worth, dens, gang members, Trust.
- **Gap 1: police.** You had 0 police raids; the bot has about 0.5. A bot can't do better with one bribe a month and 2–3 dens open, so you manage Suspicion better than any rule we can write simply. Takeaway: the police side is easy for a skilled human (your note "police may be too easy").
- **Gap 2: the bot loses 5.6% of games by bankruptcy against tiers 1–3** (spends to the last yen). Not a factor at tiers 5–6.

## 3. What we learned about your style (useful for Steps 3–5)
1. **Keeping free gang members early is what costs.** The strongest bot with 6 free from month 3: 57% → **7%** against tier 6. With the same 6 free **from month 11**: 51%. Hiring early takes cash from the land race at the moment it matters most, and the rival matches half your free count. **You (and the bot) win by building the war chest late.**
2. **Low fees cost almost nothing** if you switch to High in the last month (57% → 56%).
3. **More dens only work with Suspicion care.** 3 dens without it: 57% → 40% (police raids 0.9). With "restaurants when Suspicion runs high + bribe before a raid": back to 52–57%.
4. **Converting more is bad:** converting at 1.5× gain instead of 2× drops the bot from 50% to 9%.
5. Bot attacks don't pay: forcing more attacks (2 a game) drops it to 3%. Same as Sim Report v12.

## 4. What it says about the rival (input for Step 3)
- **"The rival rarely attacks" is confirmed:** against Tata v2 the top tier starts only **0.2 attacks a game**. Reason: it attacks only when you have ≤ 4 free gang members, and Tata v2 keeps 8.
- **Shops:** in the sims the top-tier rival gets ~0.9 of the 2 Shops blocks against Tata v2. In your games it got none, so you take Shops earlier than the bot does. The Step 3 fix (rival values Shops earlier) is still needed; test it against a Tata v2 that buys Shops early too.
- The top-tier rival is raided by the police 0.3 times a game against this style.

## 5. Tata v2 in the engine (for reference)
Base: the strong bot "v3" (Sim Report v12) plus:
- Low fees, High in month 18 · up to 4 dens (also when behind) from month 6 · bribe when this month's projected Suspicion reaches 95 (or Suspicion ≥ 70) · build only restaurants while Suspicion + 2 × the monthly gain ≥ 70
- War chest **6 free from month 11** (at most 1 before) · attacks: v3's rules (60% win chance, worth it, never in a Slow month)
- File: `Simulations/v14_sim/results/tata_v2.json` · ladder with references: `results/ladder_tata.json`

## 6. Engine changes in v14_sim (all off by default)
- `rival.ts` Profile: `bribeProjected`, `bribeMargin`, `calmAt` (+ helpers `suspicionGainNow`, `projectedSuspicion`)
- `fights.ts` FightProfile: `keepFreeFrom`
- `scripts/lib.ts`: games also record end-of-game gang members, free, Trust, bribes, top Suspicion
- New script `scripts/htata.ts [N] [tiers] [grid | file.json]`
- **Gates:** with the new switches off, every old result is identical (ladder at tier 6: same numbers as v13_sim) · `plancheck` 0.000%

## 7. Next (Step 3, needs OK)
Rival fixes for tiers 4–6, tested against Tata v2 + the strong styles + first-timer models:
- buy Shops by value (earlier), 
- an attack rule that reads the win chance it can actually reach, not "you have ≤ 4 free", plus a push in months 13–18,
- fix the "Rival hired N free men" chip (it appears for defence hires),
- optional: better police pressure (your 0 raids).
**Pass:** Tata v2 stays 40–60% at tier 6 · tiers 1–3 unchanged · rival buys Shops in some of your-style games · 2–4 fights a game against strong play · rival losses 0.
