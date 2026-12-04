# Ninkyō 任俠 — Sim Report v11.1: replacing the cooldown
*Nov 10, 2026 · addendum to Sim Report v11 (unchanged) · engine `Simulations/v11_sim` · Tata: a 4-month cooldown takes away freedom; ~3 fights a game is fine*

## Question
Can fights stay rare without a hard "wait N months" rule?

## Tested (on top of the v11 set: response 1.5, Village −10, near-Village −2, calmer rival; no cooldown)
2,000 mirror games + 1,000 games per player style, varied habits.

| Option | Fights/game | First mover | Peaceful | Guarded | Raider (0 free) | Raider + 2 free | Adaptive | Late fights (m13–18) |
|---|---|---|---|---|---|---|---|---|
| Cooldown 4 (v11 pick) | 2.4 | 48.8% | 43.3% | 46.9% | 40.7% | 48.1% | 52.5% | 41% |
| A. No limit | 3.6 | 51.3% | 40.9% | 46.9% | 37.2% (7.0 fights) | 45.7% | 52.9% | 40% |
| **B. Rising Suspicion +10 per earlier fight** | **3.0** | **50.5%** | 43.7% | 46.9% | 37.3% (4.9 fights) | 44.4% | 51.9% | 34% |
| C. Rising Trust cost +2 per earlier fight | 3.3 | 51.3% | 43.3% | 46.9% | 36.1% | 46.5% | 51.7% | 44% |
| D. On alert (defender ×1.3 for 3 months) | 3.4 | 50.9% | 43.2% | 46.9% | 37.2% | 45.2% | 50.9% | 41% |

All options: bankruptcies 0%, police raids 0.36–0.40 per family, "bait: hold 5 free" 39.3%.

## Decision: B (Tata, Nov 10)
- Attacker Suspicion: **+20, +30, +40 …** (+10 for each fight it started before, won or lost; cancelled fights don't count).
- Why: keeps full freedom (raid any month, at a rising price), uses the existing police/bribe system, and cuts spam the most (a no-defense Raider: 7.0 → 4.9 fights) while normal play barely changes.
- Trade-off: fewer late fights (34% vs ~40%). If the playtest feels quiet late, try +5.

## Files
- `src/engine/fights.ts`: new switches `suspAttStep` (chosen: 10) and `trustAttStep` (option C, off).
- Final set for the export: `{"response":1.5,"suspAttStep":10,"villageRaidTrust":10,"nearVillageTrust":2,"rival":{"minSwing":8000,"minEdge":1.5,"baseChest":1}}` (cooldown 0).
