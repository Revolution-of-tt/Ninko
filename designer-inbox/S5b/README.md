# designer-inbox/S5b — README (Nov 28, 2026)
Milestone **S5b: rival tiers 4–6 (Shops, attacks, late push) + small S5a follow-ups.** Data **v15**: only `rivalTiers` tiers 4–6 change. GDD **v3.2**.

| File | Goes to | What |
|---|---|---|
| `game-data.json` | `data/game-data.json` | Data v15 (exported from Ninkyo_Numbers_v15_2026-11-28.xlsx). Same as v14 except `version`, `balanceTest.v15`, `rivalTiers.note` and tiers 4–6 (`eco.shopsFrom`, `fight.weakAt` 99, `fight.late`) |
| `test-plans.json` | `docs/test-plans.json` | Unchanged content (v15 export) |
| `GDD_v3.2.md` | `docs/GDD_v3.2.md` | Rules. Read "What changed in v3.2", §10.1 "v3.2 changes for tiers 4–6", §23 "v3.2 additions" |
| `Rival_v2_spec_v15_additions.md` | append to `docs/Rival_v2_spec.md` | Exact meaning of the new keys and the order of overrides |
| `balance-targets-v15.json` | `docs/balance-targets-v15.json` | New `npm run balance` targets (all six tiers should match exactly) |
| `reference-sim-engine/rival.ts`, `fights.ts` | read only, never import | The v14_sim code the new habits were tested with |

Keep `docs/balance-targets-v14.json`, `docs/GDD_v3.1.md` and every older file.
