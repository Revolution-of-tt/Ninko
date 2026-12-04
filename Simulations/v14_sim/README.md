# Ninkyō v10 simulation (Nov 9, 2026)
Simulation copy of `ninkyo-game/src/engine` with the v10 playtest rules as switches (`src/engine/v10.ts`).
All switches off = identical to the shipped game (checked on 1,000 seeds). Not the game: a reference for Claude Code.

Setup: `npm install` (needs tsx, typescript), then `npx tsx scripts/<file>.ts`.
- `scripts/ruletests.ts` — rule checks (16 PASS)
- `scripts/check2.ts` — v9 gate (needs /tmp/ts_mirror.json from the shipped engine)
- `scripts/hs2.ts <config.json> '[11150]' 2000` — balance with varied habits (head-start tuning)
- `scripts/e4.ts <config.json> 1000` — strategy matrix + exploit hunt
- `scripts/e1.ts`, `e3*.ts`, `e4b.ts` — experiments in the report
- `configs/` — Set 1 (18 months), Set 1 Hard (rival reserve 1.5), Set 2 (15 months)
Report: `Simulations/Ninkyo_Sim_Report_v10_2026-11-09.md`
