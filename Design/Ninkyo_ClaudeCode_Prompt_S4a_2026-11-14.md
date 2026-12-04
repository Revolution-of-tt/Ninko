# Ninkyō — Claude Code prompt for milestone S4a (playtest fixes, "Attack" wording, early lock)
*Nov 14, 2026 · new Claude Code session in the `ninkyo-game` folder · files are in `designer-inbox/S4/` (read its README first)*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/build-plan.md and designer-inbox/S4/README.md. We're on milestone S4a (GDD v3.1: "What changed in v3.1", §6.4, §6.6, §23 "v3.1 additions"). Show me your plan before changing anything. The rival's behaviour does NOT change in S4a (that is S4b): it keeps today's rules and simply never picks a locked business.

Data first:
1. Copy designer-inbox/S4/game-data.json → data/game-data.json, test-plans.json → docs/, GDD_v3.1.md and Rival_v2_spec.md → docs/. Extend the data types and validator for: unlock, businesses[].availableFromMonth, rivalTiers (types + validation only; not used yet). Keep turnOrder.firstMoverStartCash as the head start for now (10600).

Rules (engine + tests):
2. Early lock: a business type can't be started before unlock[type] (venue month 4, den month 6): refused in build, buy-and-build and as a convert target, with a friendly error ("Entertainment venue: available from month 4"). Same check for both families; the rival's business choice skips locked types.
3. Converting: converting.demolishMonths is now 0. Check nothing assumes 1 (opening month, closed/convert logic, tests).
4. docs/test-plans.json must pass again (Honest final Net Worth ¥181,804, Greedy ¥178,294, every month within 1%).

Wording:
5. Gang fights are called "Attack" on every button, panel, banner, report and error ("Attack…", "Attack on D2: WON", "+30 attack"). "Police raid" stays for the police. Rename in UI text and docs/screens.md; engine identifiers can stay.

Playtest fixes (UI):
6. Being attacked: banner "Rival attacked your Bar (D2): YOU DEFENDED · you lost 1, they lost 3" or "YOU LOST · Bar closed until month 9". Banners must not cover the top map row.
7. Top bar: "Suspicion 14 (−6/mo)", "Trust 55 (+3/mo)" with a tooltip breakdown. Warn when NEXT month's projected Suspicion reaches 100 ("Suspicion 62 → next month ~104 ⚠ police raid"), including a pending attack's Suspicion.
8. Build and Convert panels: locked types show "Available from month N" and are disabled; each type shows "Pays back in ~N months on land you own" (engine helper, no numbers in the UI).
9. "Staff all" (Street Report + Property tab): staffs every ready business from free gang members, hires the rest, shows the cost and "leaves you N free" before confirming.
10. Gang tab: the recruit stepper resets to 1 after recruiting (bug: count is never reset in src/ui/tabs/GangTab.tsx) and shows "You'll have N (X free)".
11. Rival panel: "⚠ Rival hired 3 free men this month" (replaces "+3 this month free").
12. Tiles: a closed business shows "Closed · until month N" before any "Under construction" text (bug in src/ui/view/tileView.ts ownedSubline); if N is after the last month: "Closed for the rest of the game". Check the Guard button on an unguarded Village/Shops block in the browser.
13. Layout: the whole game fits a 13-inch laptop window: the map scales to the window height, the side panel scrolls inside, End month is always visible.

Done when: npm test green (new tests for 2–4), npm run balance still runs and you report its numbers (first mover, fights per game, police raids, bankruptcies) without tuning anything, docs/screens.md updated, and a short docs/S4a_report.md lists what changed. Don't change any number in data/. Commit: "S4a: playtest fixes, Attack wording, early lock".
```
