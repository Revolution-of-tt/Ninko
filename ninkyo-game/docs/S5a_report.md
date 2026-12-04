# S5a report: guided first game + clarity pass
*Nov 21, 2026 · spec: `docs/S5a_guide_spec.md` · screens only: data stays v14, no rule or rival habit changed*

## Checks
- `npm test`: **509 tests pass** (481 before S5a; new: 14 `previewAction` tests, 12 guide/tip/preview-chip tests; S4 view tests updated where the wording got shorter).
- `npm run build`: passes.
- `npm run balance`: **identical** to the run saved before any S5a change (`docs/balance-before-S5a.txt`): every line of all six tiers is the same (compared with `diff`, ignoring only the start time and duration). Rival losses 0, rule problems 0.
- Browser (1280×760): guided game from the Title with `?seed=1` (you move first): steps 1–10, the farewell, a Slow-month tip in month 7, the rival replay after End month. `?seed=2` (the rival moves first): replay after the coin flip and before each Street Report, steps 1–6, and the "ready but closed" tip on End month after Skip guide. No console errors.

## What changed
**Engine** (pure, tested)
- `src/engine/preview.ts`: `PlayerMove` (the 14 planning moves), `runMove` (runs one checked move) and `previewAction(state, move)`. It runs the real move on the state you have now and returns before/after/change for cash, free gang members, Suspicion and Trust at month end, and income, Suspicion and Trust per month once everything you own is open, plus the error if the move is refused. It never changes the state (tested for every move). The screens now play every move through `runMove`, so the preview and the move can't disagree.

**Screens**
- Colour code: `src/ui/styles/colors.css` holds every colour (spec §3.1). The other stylesheets only use its names. Suspicion is purple, selection is a thick dark outline, and buttons are coloured by what they do. Colour always comes with a word, shape or icon (YOU/RIVAL, solid/dashed, ⚔, 👮, →, +/−).
- Result preview: `src/ui/preview/` (a `ConfirmButton` that shows the chips, plus the top-bar preview). It is on every confirm listed in spec §3.4.
- Fewer words: see the table below. "+ Recruit" is in the top bar, and the meters pulse once at the start of planning.
- Rival replay, NEW dots and clickable rival lines: `src/ui/screens/RivalReplay.tsx`, `reportsView.newRivalBlocks`.
- Grey blocks: `view/customerView.ts`, plus faint CSS dots during planning.
- Guide: lines in `src/ui/text/guide.ts` (one editable file), step checks in `src/ui/view/guideSteps.ts`, one-time tips in `src/ui/view/tipTriggers.ts`, bubble/arrow in `src/ui/guide/`. Local storage keys: `ninkyo.finishedGame` and `ninkyo.tipsSeen` (`src/ui/playerStorage.ts`), next to `ninkyo.rivalRank`.
- How to play: "The short version" (5 lines) on top, the old text under "Rules in full".

## Word counts (spec §3.2)
Visible words on each screen (hover tips not counted), same game both times: `?seed=1`, rival rank 6, the same moves (bar on E1, staffed in month 2), guide off.

| Screen | Before | After | Change |
|---|---:|---:|---:|
| Title | 77 | 64 | −17% (adds the 7-word Guide checkbox) |
| How to play (popup, as it opens) | 622 | 56 | −91% (short version; the full 596 words are one click away) |
| Coin flip | 30 | 21 | −30% |
| Street Report month 1 / 2 / 3 | 64 / 93 / 81 | 41 / 75 / 58 | −36% / −19% / −28% |
| Top bar | 38 | 39 | +3% (adds "+ Recruit") |
| Map (40 tiles + key) | 202 | 179 | −11% (key behind a link; grey blocks gained "Customers: …") |
| Side panel: Overview | 66 | 37 | −44% |
| Gang | 108 | 66 | −39% |
| Fees | 63 | 52 | −17% (adds a preview under each level) |
| Police | 90 | 42 | −53% |
| Property | 69 | 49 | −29% |
| Fight tab | 45 | 33 | −27% |
| Block panel: free Empty space, Bar picked | 182 | 85 | **−53%** |
| Block panel: your business (Convert rows) | 195 | 91 | **−53%** |
| Block panel: rival block | 38 | 38 | 0% |
| Fight panel | 125 | 95 | −24% |
| Month Report month 1 / 2 | 50 / 57 | 50 / 57 | 0% |
| End screen | 71 | 71 | 0% (no text change; not recounted) |
| **All of the above (How to play apart)** | **1,744** | **1,243** | **−29%** |

Each side-panel count includes about 18 words that every tab shares (tab names, payday box, End month).

**The −40% target was not reached overall (−29%).** The panels where the testers got lost are down 40–55%: Block panel, Police, Gang, Overview, and the Street Report's first month. What's left is mostly numbers. On the map almost every word is a block id, a name or a price. The Month Report is income lines and ¥ amounts. The End screen is a table and an 18-month chart. The preview chips the spec asks for also add about 45 words across these screens. Going further would mean hiding numbers (tile prices, Month Report notes such as "Normal ×1 · bonus ×1.3", the chart's month labels), and the spec says not to drop any. **Decided (Tata, Nov 21): keep the numbers visible; −29% is accepted for S5a.**

## Not done as written, or worth a second look
1. **−40% words**: −29% overall (see above).
2. **Guide step 4** uses your rule: done when 1 gang member stays free after the new business opens, or you recruited this month. It only counts once you own a business, so it can't skip itself at the start (you begin with 2 free). Line: "Your bar will need 2 gang members. Recruit 1 more to keep a guard at home." (2 and 1 come from the data and the game.)
3. **Steps 8 and 9 are both in month 3.** Step 8 (Suspicion) shows on the month-3 Street Report and step 9 (Defense) during month-3 planning. Steps 8–10 show in their month even if an earlier step is still waiting. The waiting step comes back afterwards ("economy first", but the one-month lines aren't lost).
4. **Step 10** points at the Entertainment venue row only while a Build panel is open; otherwise it is the bubble alone. The farewell line shows on the month-5 Street Report with **Got it**.
5. **Step 1** outlines Cash and Start planning; the arrow points at Start planning.
6. **The guide bubble covers the bottom-left map tiles** (row 5, A–D) while it shows. That is the spec's place (lower-left, never over the top row or End month). If testers want those tiles, it could sit over the Key strip instead.
7. **"Your bar is ready but closed"** (tip on End month) stops End month once: the first press shows the tip, a second press ends the month. That's the only time a bubble holds anything up, and only once per player.
8. **Tip triggers I had to interpret:**
   - "Cash below the next month's salaries" = cash < gang members × salary (it ignores next month's income).
   - "Attacked for the first time" = the first rival attack that **closed** one of your blocks. A defended attack doesn't trigger it, since the line says "They closed your …".
   - "Rival free gang members jump" uses the same signal as the rival chip, which S5b fixes.
9. **Guide settings in `guide.ts`** (not in `data/`, as agreed): `emptySpacesLeftAt: 3`, `lowTrustAt: 30`, `townFullMonth: 13`, plus `suggestedBusiness: 'bar'` (the business step 3 points at). "Police are close" uses `suspicion.warnAt` (80) from the data file.
10. **Guided game and rank:** it plays your current rank and counts for the rank (your answers 2 and 4). "Has finished a game" is set when a game ends with any result; an abandoned game doesn't count.
11. **Added, not in the spec:** a small "Reset guide and tips" link next to "Reset rival rank" on the Title (for playtests).
12. **Rival replay when it moves first:** the map already shows the town after its moves, so each step flashes the tile and names the move but doesn't show a "before" picture.
13. **Customer dot colour:** the Street Life "Workers" dots (`animationSettings.ts`, your Stage 1 colours) are the same vermilion as the rival. I didn't change them; a brown such as `#8A5A2B` would keep vermilion meaning "rival" only.
14. **Income in the preview** ("+¥2,080/mo") is the same "about ¥/month" as the Build rows (Normal demand, today's Trust), so a Busy or Slow month will differ.
15. The meters pulse when planning starts, not behind the Street Report, so the pulse is seen.
