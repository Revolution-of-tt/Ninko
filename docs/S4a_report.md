# S4a report: playtest fixes, Attack wording, early lock
*Nov 20, 2026 · GDD v3.1 · data v14 · 448 tests pass · build passes*

## Data
- Copied from `designer-inbox/S4/`: `data/game-data.json` (v14), `docs/test-plans.json` (v14), `docs/GDD_v3.1.md`, `docs/Rival_v2_spec.md`, `docs/balance-targets-v14.json`.
- New types: `unlock`, `businesses[].availableFromMonth`, `rivalTiers` (`src/data/s4Types.ts`). The validator (`src/data/validateS4.ts`) checks unlock months and types, that each `availableFromMonth` matches `unlock` (a type not listed counts as month 1), that tiers run 1…N with a start cash, and the rank. `rivalTiers` isn't used yet (S4b).
- The head start is still `turnOrder.firstMoverStartCash` (¥10,600).

## Rules (engine)
- **Early lock** (`isUnlocked` / `unlockMonth` in `blockRules.ts`): venue from month 4, den from month 6. Build, buy-and-build and convert refuse with "Entertainment venue: available from month 4", for both families. The rival's business list skips locked types; otherwise the rival is unchanged (so in months 1–3 it builds a bar where it used to build a venue). `lockProblems()` checks that no business was ever started before its unlock month. The auto-play test and the 100 rival games run it.
- **Converting without a demolition month:** `demolishMonths` = 0 comes from the data. Stall → bar opens next month, bar → venue 2 months later. Converting into a stall opens it at once, staffed by the old business's gang members. The rival's "4 months of earning" check now counts no demolition month either.
- **Scripted plans** match the sheet in every month, with fights on and off: Honest ¥181,803.96 (sheet ¥181,804), Greedy ¥178,294.44 (sheet ¥178,294).
- New tests: `earlyLock.test.ts` (9), new convert timing tests, `validateS4.test.ts`, `meterForecast.test.ts` (the forecast equals the real month end in 50 games), `payback.test.ts`, plus view tests.

## Wording
- Gang fights are called **Attack** on every button, panel, banner, report and error: "Attack…", "Attack D2 · Bar (rival)", "Order the attack", "⚔ Attack ordered", "Attack on D2: WON", "+30 attack" / "+5 attacked" / "−4 attack", "The HQ can't be attacked." "Police raid" stays for the police ("Police raid at 100!", "police raid → 50"). Engine names stay as they were. `docs/screens.md` and the CLAUDE.md words list are updated.

## Playtest fixes (UI)
- **Banners:** "Rival attacked your Bar (D2): YOU DEFENDED · you lost 1, they lost 3" / "…: YOU LOST · Bar closed until month 9 · you lost 2, they lost 1". The losses stay on the "YOU LOST" line too, so the player sees both results. Banners sit low on the map, above the key and Skip, so the top row stays visible.
- **Top bar:** "Suspicion 14 (−6/mo)", "Trust 55 (+3/mo)", with a hover breakdown (`suspicionForecast` / `trustForecast` in `src/engine/meterForecast.ts`: the same sums as the month end, plus a pending attack). "Suspicion 62 → next month ~104 ⚠ police raid" appears when the projection reaches 100.
- **Build and Convert panels:** locked types show "Available from month N", greyed and not choosable. Every type shows "Pays back in ~N months on land you own" (`paybackMonths` in `src/engine/payback.ts`, using the panel's own "about ¥/month" income).
- **Staff all…** in the Street Report (2+ waiting) and the Property tab (any waiting), with a confirm step: "Staffs 2 businesses · hires 1 (¥400) · leaves you 0 free".
- **Gang tab:** the stepper goes back to 1 after a successful recruit; "You'll have 14 (10 free)".
- **Rival box:** "⚠ Rival hired 3 free men this month" (real hires only, from its month log); "⚠ Rival has 2 more free men" when the count rises without hiring.
- **Tiles:** "Closed · until month N" comes before any other sub-line (the old "Under construction" bug); "Closed for the rest of the game" when N is after month 18. The separate closed badge is gone, because the sub-line now says it.
- **Layout:** the game fits 1280×720. Map rows share the window height, the side panel scrolls inside, End month is always visible. The 1280px minimum width became 1024px.
- **How to play:** a new line about the lock; the convert line no longer says "Demolition takes 0 month".

## Checked in the browser (1280×720, seed 1)
- The layout fits, and End month is visible.
- Build panel: venue and den are locked in month 1, and the payback lines show.
- My attack in month 3 (LOST) and month 4 (WON): the banner text and position, the top bar "(+13/mo)" with the attack pending, the Month Report why-lines and Fight card.
- "Closed · until month 7" on the attacked stall.
- Gang tab stepper reset.
- Staff all confirm and its result.
- Guard button on an unguarded Village. The rival never attacks Villages, so I marked one unguarded with a temporary code change and then undid it.
- No console errors.
- **Not seen in the browser:** a rival attack on you (the banner wording is covered by tests).

## Balance (`npm run balance`, 2,000 games, nothing tuned)
| | S4a | before (S2) | target |
|---|---|---|---|
| First-mover wins (varied habits) | **53.4%** | 50.5% | 47–53% (old mirror gate) |
| Fights per game | **0.56** (36% of games) | 2.96 | 2.5–3.5 (old) |
| Police raids per family | **0.00** | 0.39 | ≤ 0.6 |
| Bankruptcies | **0%** | 0% | ≤ 1% |
| Identical bots (info) | 54.0% | 17.9% | — |
| Town 90% owned | month 13.6 | 13.5 | — |

- The first mover at 53.4% is as the designer expected (design sim 53.3%). The old mirror gate is replaced in S4b.
- **Fights dropped a lot (2.96 → 0.56 per game, all in months 13–18).** Why: the rival bots used to open with a month-1 venue. Now they open with bars and then mostly buy land and convert (2.16 converts, 0.15 venues and 0.09 dens per family per game). Today's rival only attacks big targets (gap swing ≥ `minSwing`), so there is rarely anything worth attacking. The fewer venues and dens also explain why there are no police raids. This is the old tier-1 rival playing the new rules; S4b's rival v2 changes these habits. For the designer to look at, not a bug.
- 0 rule problems; no losses in any game.

## Notes and questions for the designer
- CLAUDE.md "Sources of truth" still names GDD v3.0. Only the words list was changed, as asked. Should it point to v3.1 for S4b?
- The payback line uses the same formula in the Convert panel (new build cost, not the convert cost with the 25% fee). Say if the Convert panel should count the fee.
