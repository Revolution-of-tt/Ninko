# Ninkyō — Claude Code prompt for milestone S5b (rival tiers 4–6 + S5a follow-ups)
*Nov 28, 2026 · new Claude Code session in the `ninkyo-game` folder · files in `designer-inbox/S5b/` (read its README first) · data v14 → v15, GDD v3.1 → v3.2*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/build-plan.md and designer-inbox/S5b/README.md, then designer-inbox/S5b/Rival_v2_spec_v15_additions.md and GDD_v3.2.md ("What changed in v3.2", §10.1 "v3.2 changes for tiers 4–6", §23 "v3.2 additions"). We're on milestone S5b. Show me your plan before changing anything and wait for my OK.

Data first:
1. Copy the inbox files where the README says (data/game-data.json = v15; docs/GDD_v3.2.md; append the spec additions to docs/Rival_v2_spec.md; docs/balance-targets-v15.json; docs/test-plans.json). Keep every older file. Extend the types and validator for rivalTiers eco.shopsFrom (whole month, ≥ 1) and fight.late (from + optional minChance, minEdge, maxSuspicion, maxFighters). Update CLAUDE.md: data v15, GDD v3.2, the two new rival keys in "Key rules", npm run balance against balance-targets-v15.json.

Rival (engine + tests), exactly as the spec additions say:
2. eco.shopsFrom: from that month, free Shops blocks come first in the rival's buying order (same reserve and buyPerMonth checks).
3. fight.late: from late.from, its keys replace the same fight keys; order = tier keys → posture (behind/ahead) → late. weakAt 99 needs no code. Tests for both, incl. "behind in month 14 → minChance 0.6 and weakAt 4".
4. npm run balance against docs/balance-targets-v15.json: report per tier next to the targets. All six tiers should match exactly now (the targets use the sim fix for the attack-Suspicion timing that S4b found; tier 2 should no longer be 1 game off). Rival losses must be 0. If anything differs, find why and tell me before changing anything.

Screens (small):
5. Rival chip: "Rival hired 10 men · its Defense +15 on every block" (Defense = hires × fights.response from the data; the "Rival has 2 more free men" variant gets the same Defense note). It must not suggest an attack.
6. S5a follow-ups: the guide bubble sits over the Key strip, not map row 5; Street Life "Workers" dots brown #8A5A2B (vermilion means rival only).
7. docs/screens.md: an "S5b changes" section.

Done when: npm test and npm run build green, the balance table matches the v15 targets (or you've explained every difference), docs/S5b_report.md lists what changed and the balance table. Don't change any number in data/. Commit: "S5b: rival tiers 4-6 (Shops, attacks, late push), chip wording".
```
