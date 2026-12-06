# Stage 3 — First shop

The first visual pass covers the two-month loop from choosing a plot to opening a business and seeing its income. It uses the existing v16 rules and data.

## Play the loop

1. Open the game with `?seed=6&tier=1`. Enable **Guide me** and start a new game.
2. In month 1, pick A2 next to the station. Select **Bar** and confirm **Buy + build Bar · ¥6,250**. Recruit one more gang member and end the month.
3. In month 2, use **Staff** in the Street Report. A2 changes from **Needs 2** to **Open**. End the month to see customers walk and **+¥1,560** appear at the bar.

## Design decisions

- The town uses simple flat symbols. Indigo squares with solid outlines and vermilion diamonds with dashed outlines distinguish the two families. The map stays in place during planning, replay, and Street Life.
- Building, waiting for staff, opening, and closing each have a distinct silhouette or marker and a short label. The selected build option shows when the site is ready and whether staffing is required. Buy-and-build and land-only are separate actions.
- Price, income estimates, staffing, Suspicion, and action previews stay near decisions. Multi-bonus plots show the most important visible tag plus a count. The tile tooltip and Block panel carry full detail.
- Guide prompts point to the next action, while keeping alternative choices open. Customer figures follow the existing routes, and the income shown on the map comes from the same results as the Month Report. This applies the contextual teaching approach described in [The Impact of Tutorials on Games of Varying Complexity](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf).

## Checks

- All 557 tests and the production build pass. The six-tier balance report matches the v16.1 baseline over 3,000 games.
- Ran the guided first shop in Edge at 1280×800 and 1440×900, including keyboard plot selection and reduced motion. Checked the displayed construction cost, staffing state, A2 income, and the plot's stable position during Street Life.
- New-player comprehension still needs human playtesting. This pass covers the town and first-shop sequence. The title, month-end receipt, and final screen are outside this pass.
