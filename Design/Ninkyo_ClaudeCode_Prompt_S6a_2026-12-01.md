# Ninkyō — Claude Code prompt for milestone S6a (Takeover + Olympic contract)
*Dec 1, 2026 · new Claude Code session in `ninkyo-game` · files in `designer-inbox/S6a/` (README first) · data v16 → v17, GDD v3.3 → v3.4*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/build-plan.md and designer-inbox/S6a/README.md, then designer-inbox/S6a/S6a_spec.md and GDD_v3.4.md ("What changed in v3.4", §6.8, §8, §10.1, §11.8, §22, §23 "v3.4 additions"). We're on milestone S6a. Show me your plan before changing anything and wait for my OK.

Data first:
1. Copy the inbox files where the README says (data v17, GDD v3.4, docs/S6a_spec.md, docs/balance-targets-v17.json, test-plans). Keep every older file. Types + validator for takeover, opportunities and opportunityRules. Update CLAUDE.md (data v17, GDD v3.4, Takeover and the offer under "Key rules", balance against v17).

Engine (pure, tested), exactly as S6a_spec.md §2–4:
2. Takeover: order flag (only from takeover.fromMonth, open business targets); on a won takeover the block, land value and business value change owner, closed this month only, defender keeps income already paid, staffed if the attacker has enough free men else "Ready · needs N", loot as today. Tests: before month 13 nothing changes; Village/Shops never; Net Worth moves exactly; staffing short case; the taken business earns for the new owner next month; with `takeover` missing = exactly v16.
3. The Olympic contract: take once in its month from cash; pays perMonth months 14–18 after Trust; Net Worth counts payments still to come. Tests for payday, Net Worth, can't take twice / wrong month / not enough cash; with `opportunities` missing = exactly v16. docs/test-plans.json still 0.000%.
4. Rival habits (spec §4): takeover only from tier 5 with the swingTakeover gain; takes the offer whenever it has the cash in hand that month (no reserve check); from tier 5 saves for it in the 2 months before. Tests for each.
5. npm run balance against docs/balance-targets-v17.json: player = tier-1 habits (never takes over, takes the offer only from cash). All six tiers should match exactly, incl. takeovers and offer columns. Rival losses 0. If anything differs, find why and tell me before changing anything.

Screens (GDD §23 "v3.4 additions"): Take it / Just close it in the Fight panel (from month 13; grey hint before), banners and rival replay chip for takeovers, "Taken · opens month N" tile, Street Report offer card (month 11 on) with Take contract button + result preview in month 13, Month Report contract line, Property tab contract, two one-time tips, two How to play lines. Text in the usual editable files (guide.ts, howToPlay.ts). Every number from the data.

Done when: npm test and npm run build green, balance matches v17 (or every difference explained), docs/screens.md "S6a changes", docs/S6a_report.md with what changed and the balance table, checked in the browser with ?seed=1 and ?tier=6 (play to month 13: take a business, take the contract). No number in data/ changed by you. Commit: "S6a: Takeover from month 13, Olympic contract".
```
