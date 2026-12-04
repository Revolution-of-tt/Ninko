# Ninkyō 任俠 — Stage 2 Kickoff Brief (fights)
*Nov 9, 2026 · for the new Stage 2 design chat · based on GDD v2.4 (§11, §17) and data v12 (`fights_stage2`, `rival.stage2FightRules`)*

## 1. Goal and scope
- **Stage 2 goal (GDD §17):** hard decisions. Visible rival strength, free-gang-member squads, **Raid**, injuries, rival fight behavior.
- **Build order:** **Raid only first**, playtest it, then decide on Takeover, event cards, adjacency rules and upgrade cards.
- **Success test for Stage 2:** fights are rare but big (~1–2 per game); no single fight style dominates; the first mover still wins 47–53% (varied habits); a first game still takes ≤ 40–45 min; and months 13–18 get more interesting.

## 2. The fight rules as written (GDD v2.4 §11, data v12)
- Only **free** gang members fight. 1 fight per month per family. No fights in months 1–2 (`FightFirstMonth` 3).
- **Defense** = target block's guards + 0.75 × defender's free gang members (`FightResponse`).
- **Win chance** = A² ÷ (A² + (1.35 × D)²) (`FightHome` 1.35, `FightSharpness` 2). Shown before confirming.
- **Costs:** ¥200 per fighter. Suspicion +20 for the attacker, +5 for the defender. Trust −4 for the attacker.
- **Injuries:** if the attacker wins, 20% of fighters / 50% of defenders; if it loses, 50% / 20%. Injured gang members are out 2 months and still paid.
- **Raid reward:** the target business closes for 2 months, and the attacker steals 1 month of its income.
- **Rival fight rules** (`rival.stage2FightRules`):
  1. Strike back at the attacker's best target if attacked last month.
  2. Raid your best business when your free gang members ≤ 1, and only if its win chance ≥ 60%.
  3. Otherwise keep free gang members equal to yours, up to 5.
- **Old sim results (v1.x economy: 12 months, guards everywhere, Nov 6):**
  - Raider beats Peaceful 70–84% · Guarded beats Raider 94% · Peaceful beats Guarded 100%
  - Adaptive beats all, 63–85%
  - **These results are no longer valid. Re-run them.**

## 3. Problems the v2.2–v2.4 changes created (decide these first)
| # | Question | Why it matters now | My recommendation (to discuss) |
|---|---|---|---|
| 1 | **Which blocks can be raided?** | Raid targets a *business*; with staff on opening, businesses under construction or waiting for staff have no staff, and Empty spaces have 0 guards | Only **open (staffed)** businesses can be raided (same as police raids). Nothing to steal from closed ones |
| 2 | **Defense of a business** | "Block's guards" now = its staff (a bar = 2) | Keep: staff defend their business |
| 3 | **Injured staff** | If a raid injures a bar's staff, is the bar still open? | The business is already closed 2 months by the raid; injured staff return with it. Injured *free* members: out 2 months |
| 4 | **Raid vs. sell/convert** | Can the defender sell or convert a business that was just raided (closed)? | Allowed (it's their land); a closed business still counts in Net Worth |
| 5 | **Fights near Village blocks** | GDD §11.5: extra Trust cost not yet set; Villages now also lower Suspicion | Test −2 Trust extra for the attacker when the target is next to a Village block |
| 6 | **Pulling guards to fight** (GDD §19 Q2) | More options, more complexity | Not in Stage 2 v1 (keep "free gang members only") |
| 7 | **Rival's cash reserve vs. war chest** | The rival keeps a 2-month reserve, and free fighters cost salaries | Re-tune "keep free gang members equal to yours, up to 5" in the sims |
| 8 | **Takeover of unguarded land** (GDD §19 Q9) | Empty spaces now have 0 guards | Out of Stage 2 v1 (Raid only); decide after the Raid playtest |
| 9 | **Police raids + fights** | Fights add Suspicion (+20 / +5); Villages remove it | Check in the sims that fights don't trigger constant police raids |

## 4. Simulation plan (in `Simulations/v10_sim`, see HOW_TO_RUN.md)
1. Add the fight rules to the **engine copy** (new file, e.g. `src/engine/fights.ts`) as switches, all off by default. Check that the v12 results are unchanged with fights off (first mover 48.9%, scripted plans unchanged).
2. Fight bots on top of the existing economy profiles:
   - Peaceful
   - Guarded (keeps free gang members)
   - Raider
   - Adaptive (reads the rival's visible strength)
   - the rival's fight rules
3. **Measure:**
   - the strategy circle (who beats whom)
   - fights per game
   - first-mover balance (varied habits)
   - police raids per family
   - bankruptcies
   - Net Worth spread
   - when fights happen (do they fill months 13–18?)
4. **Exploit hunt:** e.g. raid then sell, dismiss injured, cheap fights for stolen income.
5. Tune `fights_stage2` numbers and the rival fight rules, then pick a recommended set.
6. **Outputs:**
   - Numbers v13 (new `Fights` section feeding the existing named cells)
   - export (a new exporter if needed)
   - GDD v3.0
   - Stage 2 Definition of Done + build plan
   - Claude Code prompts S1 (fight engine + tests), S2 (rival fights + balance), S3 (screens: Fight tab, win chance, injuries, Month Report lines)

## 5. Inputs to bring into the new chat
- Playtest notes from all 3 players (time, confusion points, what they liked, late-game feeling, rival fairness).
- Any Stage 2 ideas you have (fight feel, what a "big moment" should look like on screen).

## 6. Watch-outs
- Keep the Stage 1 economy numbers frozen while fights are being designed, unless a sim shows fights break something.
- Every number change: sheet → export → designer-inbox → Claude Code → `npm run balance` (varied habits).
- Identical-bot balance is info only; use varied habits.
