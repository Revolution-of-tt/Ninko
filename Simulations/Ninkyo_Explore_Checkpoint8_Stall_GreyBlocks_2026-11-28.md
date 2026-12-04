# Ninkyō — Exploration Checkpoint 8: street stall role + grey blocks (Step 4)
*Nov 28, 2026 · engine `Simulations/v14_sim` · data `Numbers/export_v15` (unchanged) · sim fix on (`FIX=1`) · nothing in the game changed · proposal waits for Tata's OK*
*Note: done before the S5 re-playtest (Tata's call), so no human has played S5a/S5b yet.*

## 1. Result in one line
**The stall doesn't need a buff: it already has a strong role the game never explains (a cheap placeholder you upgrade later).** Every stall buff tested mostly helps the tier-1 rival (it builds 5–6 stalls a game) and makes first-timers lose more. For the grey blocks, a **light adjacency bonus** is affordable (±5 points, near noise), but it's flavour, not a fix.

## 2. How we tested
- New switches in the sim (off by default; with them off, every old result is identical, `plancheck` 0.000%):
  - `greyBonus`: a business sharing a side with Factory / Port / Offices earns × the given factor.
  - `stallStreet`: + ¥ per other own open stall next to a stall.
  - Stall `trustPerMonth` (data patch).
  - `placeAware` (bots + rival choose business **and** space by real income incl. bonuses) and `skipTypes` (a "no stalls" twin of every bot).
- Every bot and every rival tier play `placeAware` in all rows, so only the rule differs. 150–250 games per cell, tiers 1, 3, 6. Ladder: Tata v2 (Shops m8), strong v3 / z3b / xr2b, first-timer models A / B. Script `hstep4.ts`, `hstallwhen.ts`.
- S1 (stall on your Village) **not built**: it touches guards, fees, attacks and police raids; parked unless the simpler ideas fail.

## 3. Finding 1: the stall already matters, as a placeholder
Tier 6, today's rules (250 games):
| Bot | Win % | Win % if it never builds stalls | Stalls built | Converted later | Left at the end |
|---|---|---|---|---|---|
| Tata v2 (Shops m8) | 43% | **22%** | 3.5 | 3.3 | 0.2 |
| Strong v3 | 42% | **22%** | 3.6 | 3.5 | 0.1 |
| Strong xr2b (keeps them) | 24% | **38%** | 5.3 | 2.7 | 2.4 |
| First-timer A | 3% (T1: 71%) | 8% (T1: **92%**) | 4.8 | 2.6 | 2.3 |
- **How the good bots use it:** buy cheap land early (before the land boom), put a stall on it the same month (¥500, earns ~¥300 net at once), and **convert it into a bar or venue later**. Converting costs the new build cost + 25% of ¥500 = **only ¥125 extra**, with no demolition month since v3.1. Most stalls are built in month 1.
- **Keeping stalls to the end loses.** Bots that leave 2+ stalls standing do better without stalls (first-timer A at tier 1: 71% → 92%).
- So the stall is **a stepping stone for good play and a trap for beginners**. The game never says either. That's why it "feels pointless": the S4 line "pays back in ~N months" describes the stall as an end point.

## 4. Finding 2: stall buffs help the wrong family
Change in player win % vs today (same bots, same seeds):
| Candidate | Tier 1 first-timers A / B | Tier 1 strong | Tier 6 Tata v2 / v3 | "No stalls" penalty at tier 6 |
|---|---|---|---|---|
| G2: Factory stall ×2 (+ Port bar ×1.3, Offices rest ×1.3) | −6 / −12 | −1 to −8 | +1 / −7 | same (~−19) |
| G3: Factory stall ×3 | −9 / −13 | −12 to −30 | −1 / −6 | larger |
| G4: Factory stall ×4 | −10 / −17 | −17 to −29 | −2 / −2 | much larger (−26) |
| S2: stall street +¥200 / +¥400 | −5 / −12 · −15 / −28 | −7 · −15 to −33 | −1 / −1 · +1 / +1 | same / same |
| S3: stall +1 / +2 Trust a month | −11 / −31 · −16 / −48 | −1 to −14 · −8 to −28 | +10 / +5 · +14 / +15 | larger (−35 to −39) |
*(150 games per cell, ±4 points luck.)*
- **The tier-1 and tier-2 rival builds the most stalls**, so every stall buff makes the easiest rival stronger. First-timers, who start at tier 1, lose more. That's the opposite of what the guided game is for.
- **No buff makes stalls less compulsory.** The "no stalls" penalty stays the same or grows. That's the earlier sims' warning again (Handoff v7).
- S3 (Trust) also makes the top tier *easier* (+5 to +15), because the top rival barely builds stalls.

## 5. Finding 3: light grey-block bonuses are affordable (flavour)
Tiers 1 / 3 / 6, 250 games per cell, change vs today:
| Candidate | First-timers A / B (T1) | Strong at T1 / T3 | Tata v2 / v3 at T6 |
|---|---|---|---|
| **Ga** Port bar ×1.3 · Offices rest ×1.3 | −5 / −4 | −1 to −3 / −1 to −8 | −4 / −5 |
| **Gb** Port bar ×1.2 · Offices rest ×1.2 · Factory stall ×1.5 | −6 / −6 | 0 to −4 / −1 to −4 | −5 / −4 |
| **Gc** Port venue ×1.2 · Offices bar ×1.2 · Factory rest ×1.2 | −2 / −1 | 0 to −3 / −3 to −4 | −2 / −11 |
- All three are near the luck band (±3 points at 250 games); they lean slightly toward the rival, because a rival that picks spaces by real income uses them consistently.
- They give the grey blocks a reason to exist and add "where to build" decisions (Pillar 1), at little balance cost. But they don't fix anything players struggled with.
- **Not yet checked:** map luck (grey blocks are random; does one family get the good spots more often?) and first-mover fairness with a pool of styles. Needed before any of these goes into the game.

## 6. Proposal
1. **Stall: no rule change. Teach the role instead** (screens only, S5c):
   - Build panel, stall row: **"Cheap now, upgrade later: converting costs only +¥125"** (number from the data: 25% × stall cost) instead of the "pays back in ~N months" line.
   - Guide step 3 (month 1): after the bar, if there's another space you own and can't build on: "Put a stall here for now. Upgrade it later for +¥125."
   - One-time tip from month 10 when you still own 2+ stalls: "Stalls are a start, not an end. Convert them while there's time."
   - GDD §12 hidden rule: "Buy land before the boom, hold it with a stall, convert later."
2. **Grey blocks:** pick one:
   - **(a) Gb** (Port bar ×1.2 · Offices rest ×1.2 · Factory stall ×1.5). Recommended for the story: workers eat at stalls, sailors drink, salarymen lunch. Then run the map-luck and fairness checks before it goes into the numbers.
   - **(b)** Keep them as scenery. S5a already labels them "Customers: Workers / Sailors / Salarymen". Revisit with the Stage 2 "adjacency" depth item.
3. **S1 (stall on your Village):** stays parked. It isn't needed, given finding 1.

## 7. Files (v14_sim)
`src/engine/income.ts` (`greyBonus`, `stallStreet`, `placeBase`) · `src/engine/rival.ts` (`placeAware`, `skipTypes`) · `scripts/lib.ts` (stall months / converted / standing) · `scripts/hstep4.ts`, `scripts/hstallwhen.ts` · `results/step4_v1.json`/`.txt`, `results/step4_v2.json`/`.txt` · `results/ladder_step4.json`
