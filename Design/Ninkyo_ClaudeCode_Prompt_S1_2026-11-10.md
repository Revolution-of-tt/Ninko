# Ninkyō — Claude Code prompt for milestone S1 (fight engine + tests)
*Nov 10, 2026 · new Claude Code session in the `ninkyo-game` folder · files are waiting in `ninkyo-game/designer-inbox/S1/`*

Paste this, read the plan, reply OK:

```text
Milestone S1: the Stage 2 fight engine (GDD v3.0 §11, data v13 `fights` section). Engine and tests only: no rival fights (that's S2) and no fight screens (that's S3). Read everything first, then show me your plan and wait for my OK.

1. Move the designer files from designer-inbox/S1/ into place as its README says (game-data.json → data/, test-plans.json → docs/, GDD_v3.0.md → docs/ keeping the older GDDs, CLAUDE.md → root, Stage2_Definition_of_Done.md → docs/, append Stage2_Build_Plan.md to docs/build-plan.md), delete designer-inbox, then re-read CLAUDE.md and GDD v3.0 ("What changed in v3.0", §10 rival fight behaviour, §11, §14.1, §22). If you can open ../Simulations/v11_sim/src/engine/fights.ts, read it: it is how every rule below was tested (reference only, don't import or copy it).

2. Data: types + validator for the new `fights` section (all fields, incl. fights.rival and the rules text). Keep fights_stage2 and rival.stage2FightRules in the types so the file loads, but never read them.

3. Engine (new files, e.g. src/engine/fights/), each with tests:
   a. State: this month's secret fight orders per family; a log of every fight (month, attacker, target, fighters, defense, chance, won, loot, losses, cancelled); per-block closure (from/until month, on the business for Empty spaces, on the block for Village/Shops); an "unguarded" flag for Village/Shops; each family's free gang members at the end of every month (S2 needs it).
   b. Valid targets: the other family's open (staffed) businesses; Village/Shops blocks that are guarded and not closed (fights.townTargets). Not HQ, Empty spaces, unstaffed or under-construction businesses, or anything closed.
   c. orderFight(state, family, targetId, fighters, {hireMissing}): from fights.firstMonth, max 1 per month, at least 1 fighter, free gang members not already reserved; hire missing (recruit + first salary); pay fights.prepCost per fighter now. Ordered fighters stay free (they still defend) but other moves (build, staff, buy…) must not use them: reserve them in the gang-member check. Friendly errors for every refusal. Also a cancelOrder during planning (full refund) for the UI.
   d. Defense = staff/guards of the target + fights.response × defender's free gang members; winChance(A, D) = A^sharpness / (A^sharpness + (home × D)^sharpness). One function the UI will also use for "Win chance now".
   e. Resolve at End month, after the second mover's turn and before the month results (GDD §22 step 4): first mover's fight first; one roll each from the game's seeded generator (draw it only when a fight actually resolves, so fights-off games keep their exact random sequence). Target not valid any more, or no fighters left → cancelled: refund, no Suspicion/Trust, doesn't count.
   f. Losses for good: won: round(winLossAtt × fighters) attackers, round(winLossDef × defenders) defenders; lost: loseLossAtt / loseLossDef; round half up; defenders = target staff/guards + defender's free; free first, then the target's staff/guards (business → unstaffed, "Ready · needs N"; Village/Shops → unguarded, earns nothing, its guard count frees up). Lost members' salary for this month stays paid (no refund at month end) and stops from next month. If the target's income line drops this month because staff were lost, the income already paid at payday is kept.
   g. Won raid: target closed for fights.closeMonths paydays (raid in month N → closed in N+1, N+2, open again at N+3). While closed: no income, Suspicion, monthly Trust, no Village −1 Suspicion, no Shops +5%, no fee Trust; police raids skip it; still in Net Worth; staff stay assigned. Converting (or selling) ends the closure. Loot: attacker cash += the target's line from this month's payday after the Trust effect (business income incl. demand/bonus/Shops, or Village fee per block, or Shops rent); defender's cash untouched.
   h. Costs at month end (steps 5–6): attacker Suspicion + suspAtt + suspAttStep × (fights it started before, not cancelled); attacker Trust − (trustAtt + villageRaidTrust if a Village + shopsRaidTrust if Shops + nearVillageTrust if a business/Shops target shares a side with any Village block); defender Suspicion + suspDef. No watched ×1.5. These can trigger the police raid as usual.
   i. Re-guard: an action to put a guard back on an unguarded Village/Shops block (assign free or hire), which pays its fee/rent at once like buying does.
   j. Bots (testBots / auto-play): random legal fight orders for both families.

4. Tests (one per rule above), plus:
   - fights.enabled = false → scripted plans still match the sheet within 1% every month (Honest 197,245; Greedy 178,294 with a raid in month 16) and npm run balance gives the Stage 1 numbers;
   - hand-made towns for: a bar with 1 free defender → Defense 3.5, 4 attackers 41.8%, 6 attackers 61.7%; a den with 1 free → 5.5, 10 attackers 64.5%; rising Suspicion 20 / 30 / 40 for the 1st / 2nd / 3rd fight; a Village raid costs 14 Trust; closure months; loot equals the payday line; free lost before staff; cancel refunds;
   - auto-play 100 games × 18 months with random fights for both families: 0 rule problems (add fight invariants: no closed block earns, no negative gang members, reserved fighters never used elsewhere).

5. npm run balance: unchanged numbers expected (the rival doesn't fight until S2). Report them.

6. UI: only a disabled "Fight · S3" tab where "Fight · later" was. Nothing else.

7. Finish: npm test + npm run build pass; start docs/Stage2_DoD_report.md (tick only what S1 proves); update docs/build-plan.md (S1 result). Commit: "S1: fight engine (Raid v1, GDD v3.0, data v13)". Tell me in plain words what changed and what the tests show.

Do steps 1–2 first and show me the data check, then 3–7. Stop and ask if any rule is unclear or a test against the sheet fails; don't change numbers.
```

**When it's done:**
- `npm test` shows the new fight tests passing, including "fights off = Stage 1".
- `npm run balance` still gives about 48.9% (the rival doesn't fight yet).
- The browser looks the same, except the disabled "Fight · S3" tab.
