# designer-inbox/S5c — README (Nov 28, 2026)
Milestone **S5c: grey-block bonus, rival placement, stall screens.** Data **v16**, GDD **v3.3**.

| File | Goes to | What |
|---|---|---|
| `game-data.json` | `data/game-data.json` | Data v16 = v15 + `greyBonus`, `greyBonusRule`, `rivalTiers.tiers[].eco.placeAware` |
| `test-plans.json` | `docs/test-plans.json` | Same content as v15 |
| `GDD_v3.3.md` | `docs/GDD_v3.3.md` | Rules (What changed in v3.3, §5, §6.4, §10.1, §12, §23 "v3.3 additions") |
| `S5c_spec.md` | `docs/S5c_spec.md` | Exact rule, rival habit, screens, balance |
| `balance-targets-v16.json` | `docs/balance-targets-v16.json` | New `npm run balance` targets (all six tiers exact; no player cap) |
| `reference-sim-engine/income.ts`, `rival.ts`, `fights.ts` | read only, never import | v14_sim code the rule and habit were tested with |

Keep every older file (v15 targets, GDD v3.2…).
