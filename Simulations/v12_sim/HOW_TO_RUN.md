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
