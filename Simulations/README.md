# Ninkyō — Simulation scripts (Nov 6, 2026)

Run from inside this folder with Python 3 (`cd` here first; some scripts load each other by name).

| Script | What it does | Run |
|---|---|---|
| `proto2.py` | Stage 1 economy prototype (same rules as the numbers sheet). Prints Honest / Greedy month-by-month | `python3 proto2.py` |
| `search.py` | Random search for the best 12-month plan for each style (used for the sheet's sims) | `python3 search.py` |
| `search3.py` | Same, forcing a truly greedy style (≥2 gambling dens, mostly High fees) | `python3 search3.py` |
| `fight_sim.py` | Two bot families on one map with fights. Win-rate tournament for Raid and Takeover | `python3 fight_sim.py` |
| `sweep.py` | Tries many fight settings to find balanced ones | `python3 sweep.py` |
| `adaptive.py` | Adds the "Adaptive" family that reads the rival's visible strength (the final tested rules) | `python3 adaptive.py` |
| `build_numbers_sheet_v2.py` | Rebuilds the numbers sheet v2 from code (needs `pip install openpyxl`). Formulas calculate when opened in Excel | `python3 build_numbers_sheet_v2.py` |

Notes
- Bots play the economy worse than a good human; read results as "which style beats which", not final numbers.
- `proto2.py` uses slightly older Heat values for gambling/entertainment at the top; the tuned values (15 / 7) are applied further down and in the other scripts.

| `demand_sim.py` | Compares demand models (per business, per type, one town roll) for luck, risk and balance | `python3 demand_sim.py` |
| `robust_search.py` | Searches plans that survive random town rolls, then plays them head-to-head (needs demand_sim.py) | `python3 robust_search.py` |
| `build_numbers_sheet_v4.py` | Rebuilds numbers sheet v4 | `python3 build_numbers_sheet_v4.py` |
