# Ninkyō 任俠

A single-player, turn-based management game in the browser. You run a yakuza family in Showa-era Japan. Over 18 months you buy and sell blocks, hire gang members and build and convert businesses, racing a rival family to the higher Net Worth without losing the town's Trust.

This is **Stage 1**: the first playable build with placeholder visuals.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Start the game locally, then open the URL it prints (usually http://localhost:5173) |
| `npm test` | Run the tests |
| `npm run build` | Check that the production build works |
| `npm run balance` | Balance report: 1,000 rival-vs-rival games with the current data file (who wins, Net Worth, when the town fills up). A report, not a test. |

## Folders

- `src/engine/`: pure game rules (TypeScript, no React)
- `src/ui/`: React screens
- `src/data/`: loads `data/game-data.json`
- `data/game-data.json`: every number in the game
- `docs/`: design documents (GDD, screens, build plan, tests)

See `CLAUDE.md` for the full working rules.
