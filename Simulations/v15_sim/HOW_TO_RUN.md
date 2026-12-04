# v14_sim (Nov 28, 2026) = v13_sim + the "Tata v2" bot
Copy of v13_sim (v13_sim unchanged; `node_modules` is a link to v13_sim's). New switches, all off by default (old results identical): `rival.ts` Profile `bribeProjected`, `bribeMargin`, `calmAt`; `fights.ts` FightProfile `keepFreeFrom`; `lib.ts` records end-of-game gang/free/Trust/bribes. Bot: `results/tata_v2.json`, ladder `results/ladder_tata.json`. Script: `htata.ts [N] [tiers] [grid|file.json]`. Run: `export DATA=../../Numbers/export_v14/game-data.json && npx tsx scripts/hfinal.ts 500 results/ladder_tata.json`. Findings: `Simulations/Ninkyo_Explore_Checkpoint6_TataBot_2026-11-28.md`.

**Sim fix 2 (Nov 28, found by Claude Code in S5c):** `simFixPostureNW` (data flag, off by default; on with `FIX=1` in the scripts): the rival's behind/ahead check counts land bought this month at once, like the game. Targets: `results/balance-targets-v16.1.json` (only tiers 5-6 differ from v16, by one game in 500). Earlier checkpoints ran without it (effect ~1 game in 500 at tiers 5-6).

**Current data (Nov 28): `Numbers/export_v16/game-data.json`** (v15 + greyBonus + rival placeAware). Fairness: `hfairgrey.ts`; regression targets: `FIX=1 npx tsx scripts/hregress_v16.ts 500` (player no cap, placeAware). Sheet: `build_numbers_sheet_v16.py` → LibreOffice recalc → `export_game_data_v16.py`.

**Step 4 (Nov 28): stall + grey blocks.** New switches (off by default): data `greyBonus` {ZONE: {business: ×}}, `stallStreet` (¥ per adjacent own stall) in `income.ts`; Profile `placeAware`, `skipTypes` in `rival.ts`. `hstep4.ts <variants.json> [N] [tiers]` (each bot + a "no stalls" twin, all placeAware), `hstallwhen.ts` (when stalls are built / converted). Findings: `Simulations/Ninkyo_Explore_Checkpoint8_Stall_GreyBlocks_2026-11-28.md`.

**Step 3 (Nov 28): rival fixes.** New switches (off by default): `rival.ts` `shopsFrom`, `shopsExtraReserve`, buyZones `bonusThenShops`; `fights.ts` `late` (late-game push) and data flag `simFixAttackerIncome` (fixes the known Suspicion-timing difference for the attacker; `FIX=1` in the scripts). `hstep3.ts <variants.json> [N] [tiers] [ladder]` (env `SEED`, `FIX`, `ONLY`), `hrlost.ts` lists rival losses. Findings: `Simulations/Ninkyo_Explore_Checkpoint7_RivalFixes_2026-11-28.md`.

**Known difference from the game (found in S4b, Nov 20):** this sim adds an attack's Suspicion as soon as the fight resolves (`fights.ts` resolveOne), so Shops rent can be halved one month early. The game adds it at month end (GDD §11.3) and is correct. Effect: 1 game in 500 at tier 2, Net Worth averages within ¥55. Fix the sim if exact matches matter again.

**Final (Nov 14): current data = `Numbers/export_v14/game-data.json`** (venue from month 4, den from month 6, demolition 0, `rivalTiers`). `hfinal.ts [N] [ladder] [tier]` plays every tier from the export against the ladder; `hloss.ts` shows loss reasons. Tier source: `results/rival_tiers_v14.json` (→ sheet tab "Rival v2" → export). Report: `Simulations/Ninkyo_Sim_Report_v12_2026-11-14.md`.

**Phase 4 (Nov 14):** `hmatrix.ts <players.json> <rivals.json> <names> [N]` = payoff matrix + the rival's best mix of styles (`PATCH` env). `hrsearch.ts` now takes `FIGHTW`/`FIGHTT` (reward a rival that starts fights). Styles: `results/styles_all.json`, panels `results/panel_v2.json`/`panel_v3.json`, rivals v3 / v4a–c / z3b / z3bF / T2–T4 in `results/rivals.json`. Findings: `Simulations/Ninkyo_Explore_Checkpoint4_2026-11-14.md`.

**Phase 3 (Nov 14):** rule probes in `rival.ts` (`data.unlock`, `data.tiers` = true | 'built', `data.landCap`), enforced for every bot. `hself.ts <tag> '<patch>'` = self-play ladder per rule variant (resumable; run until it prints the report; saves `results/self_<tag>.json`). `hfair.ts <tag> [games per pair]` = population fairness + pacing (`HS`, `ALT`, `EXTRA` env). `hunlock.ts` = first quick probe. Findings: `Simulations/Ninkyo_Explore_Checkpoint3_2026-11-14.md`.

**Phase 2 (Nov 14):** rival v2 knobs in `rival.ts` (`patience`, `saveBlocksBuy`, `densFrom`, `posture`) and `fights.ts` (`chestRatio`, `chestAfterHit`); `turnFlow.ts` `turnOrder.alternate`. Scripts: `hrsearch.ts <tag> <seed>` (evolve the rival vs `results/panel.json`), `hladder.ts [N] [ladder.json]` with `RIVAL=results/rivals.json:<name>`, `PATCH`, `CFG`, `ONLY`, `PNOISE=1`, `RNOISE=1`. Rivals: `results/rivals.json` (r2 = best; r2e1/e5/e6 = ease when ahead by 10/15/20%). Findings: `Simulations/Ninkyo_Explore_Checkpoint2_2026-11-14.md`.

# v13_sim (Nov 11, 2026) = v12_sim + exploration tools
Copy of v12_sim; v12_sim is unchanged. Engine copy changes (all off by default, so results equal v12): `rival.ts` Profile `reserveMode`, `minBuildIncomeUntil`, `buyFirst`, `endgameFees`; `fights.ts` FightProfile `attackFrom`, `noSlow`, `endgameDismiss`; `lib.ts` `playGame(..., policy)`. New scripts: `hlib.ts` harness (player bot vs the shipped fixed-habit rival; `RIVALNOISE=1` = varied habits; `RIVALBOT=file.json:name` = rival plays that bot) · `hsearch.ts <tag> <seed>` evolutionary search (resumable, pop in /tmp; `FINAL=1` re-tests on 1,000 unseen games; `MINATT`/`MAXATT`/`OBJ`) · `hablate.ts` · `hauto.ts` · `hsteep.ts` · `hlook.ts` · `hq.ts`. Bots: `results/bots_phase1.json`. Findings: `Simulations/Ninkyo_Explore_Checkpoint1_2026-11-11.md`. Runs on the Mac shell directly: `export DATA=../../Numbers/export_v13/game-data.json` (about 2.5 ms per game; each shell call is limited to 3 minutes, background jobs don't survive).

# v12_sim (Nov 11, 2026) = v11_sim + playtest-review sims
Copy of v11_sim; v11_sim is unchanged. Only change to the engine: `rival.ts` Profile has two optional test-bot fields (`minBuildIncome`, `buildBeforeBuy`), off by default, so results equal v11_sim. New scripts: `tata*.ts` (bots copying the designer's playtest style), `bench.ts <name> <fights cfg> <patch>` (rival variant vs human-like styles), `hs3.ts` (head-start sweep with fights on), `stall.ts` (how much stalls matter), `rivnw.ts` (rival Net Worth by month). Run with `DATA=<export_v13>/game-data.json`. Findings: see the Nov 11 design chat / Sim Report v12 (when written).

# How to run the Ninkyō simulation engine (v11_sim = v10_sim + fights)

**v11 (Nov 10):** adds Stage 2 fights (Raid v1) in `src/engine/fights.ts`. Fights are OFF unless the data has a `fights` section with `enabled: true` (`scripts/flib.ts` → `fightData({...})` adds one). With fights off the results equal v10_sim exactly (gate: 48.9% · plans 0.000%). Fight scripts: `f1.ts` first look · `f2.ts` sweeps (JSON configs) · `f3.ts` first-mover split · `f4.ts` final check · `frules.ts` rule checks · `trace.ts <style> <seed>` one game. Results: `Simulations/Ninkyo_Sim_Report_v11_2026-11-10.md` + `v11.1`.

**Current data = `Numbers/export_v13/game-data.json`** (has a `fights` section, enabled). Checks on it (Nov 10): `checkexport` → validator 0 · varied habits 50.5% (fights on) · `plancheck` 0.000% · `DATA=/tmp/exp13.json npx tsx scripts/f4.ts '{}'` → mirror 50.5%, 2.96 fights/game · fights off (`fightData({}, {}, false)`) 48.9%.

---

*Nov 9, 2026 · for design chats · this folder is a copy of the game engine (`ninkyo-game/src/engine`) with extra rule switches and sim scripts. It is NOT the game; Claude Code never imports from it.*

## What's inside
- `src/engine/` — engine copy. `v10.ts` holds the rule switches and reads the v10–v12 data sections (selling, converting, staffing, netWorth, rival.v10, zone land boom, blockEffects). `orders.ts` / `actions.ts` include the R2 selling fixes. `rival.ts` takes a **Profile**, so test strategies use the same code as the rival.
- `scripts/lib.ts` — harness: `makeData(patch, rawJson)`, `run(data, games, profiles, seed0, variedHabits)`, `summarize`, `nw` (Net Worth incl. sale value).
- Key scripts:
  - `checkexport.ts <game-data.json>` — validator + balance (varied habits 2,000 + identical 1,000)
  - `plancheck.ts <empty.json> <test-plans.json> <game-data.json>` — engine vs sheet, every month
  - `hunt2.ts` — random one-month exploit hunt (uses `/tmp/exp12.json`)
  - `check12.ts` — Shops bonus, exploit loops, strategy wins
  - `e4.ts` / `e4b.ts` — strategy matrix · `hs2.ts` — head-start tuning · `lotfull.ts` — when Empty spaces run out
- `configs/` — older v10 configs (patches on v9 data). **For current work use `Numbers/export_v12/game-data.json`.**

## Run it (design chat, cloud workspace — fastest)
1. Stage the folder's files (`device_stage_files`, ≤50 files per call) or copy them, plus `Numbers/export_v12/game-data.json` and `test-plans.json`.
2. In the workspace:
   ```bash
   cd <copy of v10_sim> && npm init -y >/dev/null; npm i -D tsx@4 typescript@5
   cp <export_v12>/game-data.json /tmp/exp12.json; echo '{}' > /tmp/empty.json
   npx tsx scripts/checkexport.ts /tmp/exp12.json        # expect: validator 0 · varied ~48.9%
   npx tsx scripts/plancheck.ts /tmp/empty.json <export_v12>/test-plans.json /tmp/exp12.json   # expect 36× ok, 0.000%
   ```
3. Speed: ~1,000 games in 5–10 s (18 months). Use 2 processes in parallel for sweeps; run long jobs in the background.

## Rules of thumb
- Gate first: with any new switch OFF, results must equal the current data (48.9% · plans 0.000%).
- Balance = **varied habits** (`run(..., true)`), 2,000 games for final numbers (±2.2% luck).
- After choosing numbers: build the sheet (`build_numbers_sheet_vN.py`), recalc with LibreOffice (`soffice --headless --convert-to xlsx`), export, and re-run `plancheck` + `checkexport` on the export.

# v15_sim (Dec 1, 2026) = v14_sim + Step 5
Copy of v14_sim (v14_sim unchanged; `node_modules` links to v13_sim's). New switches, all off by default (gate: `FIX=1 hregress_v16.ts 500` = `balance-targets-v16.1.json`, 0 diffs): data `hiddenFree`, `takeover`, `opportunities`; FightProfile `read`, `readWeak`, `noTakeover`; Profile `opp`. Script: `hstep5.ts <variants.json> [N] [tiers] [ladder]` (env `ONLY`, `BOTS`, `OUT`, `SEED`, `FIX`); `hcash.ts` (cash by month). Findings: `Simulations/Ninkyo_Explore_Checkpoint9_Step5_2026-12-01.md`.
