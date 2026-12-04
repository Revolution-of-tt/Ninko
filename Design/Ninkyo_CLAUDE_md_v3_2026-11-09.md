# CLAUDE.md — Ninkyō 任俠 (Stage 1)
*Version: Nov 9, 2026 (v3: GDD v2.4, data v12: land boom per zone, Village and Shops effects)*

Read this first, every session.

## What we're building
**Ninkyō** is a single-player, turn-based management game in the browser. You are the boss of a yakuza family in Showa-era Japan (1950s–60s). Over **18 months** you buy (and sell) blocks in a random 8×5 town, hire gang members, build and convert businesses and race a rival family to the higher **Net Worth**, without making the townspeople suffer (Trust).

We are building **Stage 1: the first playable build** with placeholder visuals. No fights, no final art, no sound.

## Sources of truth (in this order)
1. `data/game-data.json` — **every number** in the game. Exported from the designer's numbers sheet (v12).
2. `docs/GDD_v2.4.md` — the rules (current version). Sections 4–10, 14, 22 (month order) and 23 (screen changes) matter for Stage 1. Older GDD files in docs/ are history only.
3. `docs/Stage1_Definition_of_Done.md` — the checklist that decides when Stage 1 is finished (v5).
4. `docs/screens.md` — layout and flow of the 6 screens.
5. `docs/build-plan.md` — milestones, in order. Work on one milestone at a time.
6. `docs/test-plans.json` — scripted 18-month plans with the sheet's month-by-month results, for engine tests.
7. Reference only: the designer's simulation copy of the engine in `../Simulations/v10_sim/` (outside this repo: how the v10 rules were tested; `src/engine/v10.ts`, `orders.ts`, `actions.ts`, `rival.ts`). Read it for ideas if you can open it; never import from it or copy it into this repo. If you can't open it, the GDD is enough.

If these disagree, or something is unclear, **stop and ask** instead of guessing. Never change game rules on your own.

## Tech stack
- **Vite + React + TypeScript**, runs in Chrome on a laptop. No backend, no accounts, no saving in Stage 1.
- **Vitest** for tests.
- Plain CSS (CSS modules or one stylesheet). No UI kit. Font: Inter.
- No new dependency without saying why first.

## Architecture rules
- `src/engine/` — **pure game logic in TypeScript.** No React, no DOM, no `Math.random()`. Deterministic: the same seed and the same player actions always give the same game. Use one seeded random generator (e.g. mulberry32) passed in, never global.
- `src/ui/` — React components. **UI never contains game rules or numbers**; it calls engine functions and shows state.
- `src/data/` — loads and types `data/game-data.json`. **Never hard-code a game number** (prices, income, thresholds…). If a number is missing from the data file, ask.
- Game state is one plain object; actions are functions `(state, action) => newState` that validate and return an error message instead of throwing for illegal moves (e.g. not enough cash, not enough free gang members).
- Keep files small (under ~300 lines). One responsibility per file.

## Words to use (players see these)
Village (not homes) · Shops · Empty space (not lot) · HQ · Station · Shrine · Police box · **Gang members** (not members/units) — shown as "working / total · free" · **Salaries** (not upkeep) · **Suspicion** (not heat) · Trust · Net Worth · Bonus space (×1.3 income, next to station/shrine) · Watched space (Suspicion ×1.5, near police box) · Street Report · Month Report · **Sell** · **Convert** · **Staff** / "Ready · needs N" · Agent fee · Demolition. Money is ¥ with thousands separators (¥12,000).

## Key rules (summary — the GDD wins if different)
- Turn = 1 month, **18 months** (`game.months`). Order: Payday → (rival turn, if it moves first) → Street Report → Plan → End month → (rival turn, if it moves second) → Street Life animation → Month Report. GDD §4 and §22 are the reference.
- **Payday at the start of the month:** this month's income comes in and all salaries go out before planning. Every purchase needs cash in hand. Anything that earns this month pays the moment you get it (a block when bought, a business when staffed). A recruit pays the recruit cost + first salary. Fee changes, dismissals, staffing, sales and converts recalculate payday; income already paid this month for a sold or converted business is kept. Only payday can take cash below ¥0 → warning on the Street Report and End month button.
- **Dismiss:** free gang members only; this month's salary back, recruit cost not refunded. The rival never dismisses.
- Taking any block = pay its price + assign its guards (zone `guards`; **Empty space = 0**). Buy any number of free blocks anywhere, cash permitting. **Land boom:** one net counter of blocks bought (buy +1, sale −1); a free block's price = base × (1 + its zone's `town.zones[].priceRisePerBlockSold`) ^ net (Empty spaces 9%, Village and Shops 3%) (`selling.marketDrop = "undoOneBoom"`).
- **Selling** (`selling`): owned Empty spaces only, with or without a business; market drops first, then the seller gets the block's current price × (1 − `agentFee`); a business on it is lost; guards and staff become free. Sold in the month it was bought = price paid × (1 − `agentFee`); no buying land after a sale that month; a business started this month can't be sold until next month (GDD v2.3 §6.5). The rival never sells.
- **Converting** (`converting`): new build cost + `demolishFeeShareOfOldBuildCost` × old build cost; the new business starts building after `demolishMonths`; old value leaves Net Worth.
- **Staffing** (`staffing.onOpening`): building hires nobody; a business opens (earns, Suspicion, monthly Trust, can be raided) only once staffed; staffing hires the missing ones.
- **Net Worth** (`netWorth.emptySpaces = "saleValue"`): Empty spaces count at current price × (1 − agent fee); Village, Shops, HQ at book value (+2%/month). Track land book value **per block** so a sale removes the right amount.
- **Turn order:** a coin flip at game start decides who moves first every month; the first mover starts with `turnOrder.firstMoverStartCash`. Run `npm run balance` after any rule or number change and report the **varied-habits** first-mover win % (`balanceTest`), plus the identical-bot % for info.
- A business's gang members also guard its block.
- Demand: **one town roll per month** (Slow 25% / Normal 50% / Busy 25%) shared by everyone; each business type uses its own multiplier. Shown before planning.
- Trust changes all income by up to ±20%. Fees are one level for all Village blocks.
- **Block effects** (`blockEffects`): each owned Village block adds `villageSuspicionPerBlockPerMonth` (−1) to the month's Suspicion; each owned Shops block raises all your open businesses' income by `shopsBusinessIncomeBonusPerBlock` (5%), before the Trust effect.
- Lose instantly: cash still below ¥0 at End month (Bankrupt), Trust 0, or HQ lost. Suspicion 100 = raid (lose the most suspicious **open** business, Suspicion → 50); warn from `suspicion.warnAt`. The watched-space ×1.5 applies only to Suspicion going up.
- Rival: same start, same rules, follows `rival.rules` and `rival.v10` in the data file (convert minimum 4 months from v11 data), **no limit on actions per month** (keeps its reserve of cash in hand). Rival cash is hidden from the player.

## How to work with me (the designer, Tata — new to coding)
- **Plan first.** For each milestone, show a short plan (files to create/change, what I'll see when done) and wait for my OK.
- Small steps. After each step: run `npm test` and `npm run build`; both must pass before you say it's done.
- Explain in plain words what changed and how I can see it in the browser.
- Commit to git after each finished milestone with a clear message. Never delete `docs/` or `data/` files; never rewrite git history.
- If you find a balance or rules problem, describe it and suggest a fix. Don't change numbers yourself.

## Commands
- `npm install` — install dependencies (first time)
- `npm run dev` — start the game locally (open the URL it prints)
- `npm test` — run tests (engine tests must include the scripted-plan checks)
- `npm run build` — production build check
- `npm run balance` — 1,000+ mirror-match games: varied-habits first-mover win % (pass: 47–53%), identical-bot % (info), town 90%-owned month

## Out of scope for Stage 1
Fights (data is in `fights_stage2`, ignore it), event cards, per-block fees, saving/loading, sound, final art, mobile layout, AI dialogue, online play, difficulty levels, selling Village/Shops blocks.
