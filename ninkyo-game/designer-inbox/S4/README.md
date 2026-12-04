# designer-inbox / S4 — files from the designer (Nov 14, 2026)
Do not edit these; Claude Code moves or copies them into place as part of milestone S4.

| File | Goes to | What it is |
|---|---|---|
| `game-data.json` | `data/game-data.json` | Numbers v14 export: `unlock`, `businesses[].availableFromMonth`, `converting.demolishMonths` = 0, `turnOrder.firstMoverStartCash` = 10600, `rivalTiers` |
| `test-plans.json` | `docs/test-plans.json` | Scripted plans v14 (Honest: bar in month 1, venue in month 4; final Net Worth ¥181,804 · Greedy unchanged ¥178,294) |
| `GDD_v3.1.md` | `docs/GDD_v3.1.md` | Design doc v3.1 (§6.4 lock, §6.6 convert, §10.1 rival v2, §23 "v3.1 additions") |
| `Rival_v2_spec.md` | `docs/Rival_v2_spec.md` | Meaning of every `rivalTiers` key |
| `balance-targets-v14.json` | `docs/` | Numbers the game engine should reproduce (S4b) |
| `Sim_Report_v12.md` | read only | Why the numbers changed |
| `reference-sim-engine/rival.ts`, `fights.ts` | read only, never import | The design sim's implementation of the new habits (`Profile`, `posture`, `reserveMode`, `chestRatio`…) |

Milestones: **S4a** = playtest fixes + "Attack" wording + early lock + convert without a demolition month. **S4b** = rival v2 (tiers, rank, head start per tier) + balance check. Prompts: `Design/Ninkyo_ClaudeCode_Prompt_S4a_2026-11-14.md` and `…S4b…`.
