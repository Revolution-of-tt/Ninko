# S5d report: minor UI changes (Dec 2, 2026)
Spec: `designer-inbox/S5d/Ninkyo_S5d_UI_Spec_2026-12-02.md` (9 changes). Screens only: no file in `src/engine/` or `data/` changed; data stays **v16**. "After" screenshots: `designer-inbox/S5d/after/`.

## What changed
| # | Change | Files |
|---|---|---|
| 1 | Guide highlight box: re-measured on scroll (capture listener, so the side panel's list counts), resize and target size change (ResizeObserver), plus the old 250 ms timer as a safety net. Same 6 px padding on all sides (less if the list's edge is closer), clipped to the target's scrolling list. A target out of view is scrolled into view once per step (targets have a 12 px `scroll-margin` so the padding fits); scrolled away again → the box hides. The arrow tries above / below (at 50 %, 75 %, 25 %, 90 %, 10 % along the box), then left / right, and takes the first spot with no text under it; none → no arrow. | `src/ui/guide/GuideLayer.tsx`, new `src/ui/guide/guideGeometry.ts`, `clarity.css` |
| 2 | Rival replay chip: one fixed place, centred at the top of the map. | `clarity.css` only (`RivalReplay.tsx` unchanged) |
| 3 | Street Report "Ready to open" rows: 2-column grid (label · Staff), chips on their own line below. | `StreetReport.tsx`, `panel.css` |
| 4 | Fees tab: cards stack full-width with 2 lines; one labelled result line under all three (hovered card, else "No change"). | `src/ui/tabs/FeesTab.tsx`, `previewView.ts` (`feeResultChips`), `clarity.css` |
| 5 | Got it on the TIMED guide steps (suspicion, defense, bigger). | `guideSteps.ts` (`gotIt`, `gotItStep`, `TIMED` exported), `useGuide.ts` (`completeStep`), `GuideLayer.tsx` |
| 6 | Recruit popover + Gang tab Recruit / Dismiss: labelled chips incl. "Salaries +¥X/mo"; top-bar "→ N free" only for Recruit / Dismiss, on the same line. | `ConfirmButton.tsx` (`labelled`), `previewView.ts` (`labelledChips`, `salaryChange`), `RecruitPopover.tsx`, `GangTab.tsx`, `TopBar.tsx`, `clarity.css` |
| 7 | Map tiles: fixed 20 px badge row with compact badges; title / subline / badge row never shrink (only the tags give way), so lines never overlap. | `map.css`, `TownMap.tsx` (one condition) |
| 8 | Guide step 10 "Save up: an Entertainment venue costs ¥X." with Got it when you can't afford it; the row is highlighted, never the Buy button. | `guideSteps.ts` (`biggerCheck`), `guide.ts` (`biggerSave`, `GuideNumbers.biggerCost`) |
| 9 | The Key strip always keeps 88 px for the guide box (`--guide-room` in `layout.css`); the S5b "strip grows while the guide shows" code is gone. | `layout.css`, `clarity.css`, `GuideLayer.tsx` |

New wording: `src/ui/text/labels.ts` ("EDIT FREELY" header): Cash / Free gang members / Salaries chips, the fee card line and the fee result line. `guide.ts`: `biggerSave`.

## Causes found
- **Change 1:** in ss1 the guide pointed at **Buy + build**, which was scrolled below the side panel's list, behind the fixed Payday footer. The box was drawn over the whole window (never clipped to the list), only re-measured every 250 ms and on window resize (not on scroll), and the arrow always went 38 px above the centre, on top of the row above. The box border also sat outside the padding on two sides only (content-box), so the padding looked uneven.
- **Change 2:** the chip didn't follow the tiles: it was centred with `transform: translateX(-50%)`, and its fade-in animation (`banner-in`) also sets `transform`, so for 0.25 s at every step the centring was lost and the chip jumped sideways by half its width. Now it is centred with margins and stays in place (only the 6 px fade-in rise remains).

## Rule change: Got it on 3 guide steps (designer-approved)
S5a said a guide step is never finished by a Next button. **S5d exception, for the TIMED steps only (suspicion, defense, bigger):** they have nothing to click, so they get a **Got it** button. Got it adds the step to the guide progress (the same "done" list the game-state checks fill), so it doesn't come back this game; they still also finish with their month as before. The guide progress belongs to one game: a new game (for example after **Reset guide and tips** on the Title) starts it empty, so the three steps show again. Tests: `guideSteps.test.ts` ("only suspicion, defense and bigger have Got it", "Got it saves the step… Reset guide and tips brings it back").

## Designer notes from the OK
1. **Map fits at 1440×900:** yes. Page height = window height (no scrolling); the map grid ends at y = 792, the guide box (88 px) starts at y = 800. Tiles are 124 px tall (the same height S5b gave them while its strip grew for the guide box; they no longer grow taller when the box goes away). Room kept: **88 px** (the box's own height with one line; a box with the stall hint line grows upward over the map's bottom edge by ~18 px rather than moving anything).
2. **biggerCost** comes from `buildPreview` (`src/ui/view/blockPanelView.ts`), the same function whose result shows "Not enough cash: this costs …" in the Block panel. When that move is refused for cash, its cost isn't returned, so the guide runs the same function a second time on a copy of the state with the cash check out of the way (cash set very high) and reads the cost there. No engine change. Checked in the browser: guide "¥10,308" = panel "Not enough cash: this costs ¥10,308 and you have ¥9,328." The Save-up line only shows when the move is refused because of cash.
3. Top bar "→ N free": only while a Recruit or Dismiss move is previewed (Recruit popover open, or the mouse/keyboard on Gang tab Recruit / Dismiss). Builds, staffing etc. still show their free change in their own chips.
4. Got it is saved with the guide progress; see above.

## Small things I decided (please check)
- **Fees cards stack** (full-width, one under the other) instead of three side by side: at the panel's 360 px, "¥250/block · Trust +1" can't fit on one line in a third of the panel.
- **Tile titles:** the spec says one line with "…". At 1440 px every title fits on one line, but at 1280 px "Empty space" became "Empty sp…" and at 1024 px "Emp…". So the title may take **up to 2 lines** (then "…"); it still never shrinks or overlaps. Changing back to one line is one CSS rule in `map.css` (`.tile-title`).
- **Compact tile badges** (9 px YOU / RIVAL, 10 px block id, 16 px "?", 6 px side padding) so id + NEW + RIVAL fit at 1280 px. If a tile has NEW + YOU/RIVAL **and** a "?", the "?" is hidden for that month (the Block panel has the same facts); there is no room for all four.
- The defense step now outlines the whole "Gang members / 6/7 · 1 free" stat instead of just the number, so the box doesn't cut through the label.
- At 1024×700 tiles are 61 px wide: titles wrap and are cut with "…", and the top bar is wider than the window. Both were like that before S5d; no change.

## For S6a (structural)
- `ConfirmButton` has a new `labelled` prop; `PreviewChips` / new `ChipLine` are exported from `ConfirmButton.tsx`. Default chips are unchanged everywhere else.
- Street Report ready rows render the Staff button with `chips={false}` and the chips as a separate grid row: keep that if S6a adds rows.
- `GuideStepView` has a new `gotIt` field; `TIMED` and `gotItStep` are exported from `guideSteps.ts`. New guide steps with nothing to click can just join `TIMED`.
- Guide arrow/box placement is all in `src/ui/guide/guideGeometry.ts` (DOM measuring only). Any element with `data-guide` / `data-tile` gets `scroll-margin: 12px`.
- Map tiles: the badge row is 20 px and never wraps; the title is ≤ 2 lines; the tags area is the only part that shrinks. S6a's "Taken · opens month N" text replaces the subline (see the decision below).
- **Checked after the commit (stand-in line on every tile, 1280×800, tiles 104 px tall):** the Taken line never overlaps anything, but it wraps to 2 lines (tiles are ~80 px wide inside) and is **cut off at the tile's bottom edge by 12–27 px** on most tiles (see `designer-inbox/S5d/after/s6a_taken_line_test_1280x800.png`). **Decided (designer, Dec 2, 2026):** on a taken tile, "Taken · opens month N" **replaces** the second line (the subline), the same way "Under construction · opens month N" does today. No third line. Check 1280×800 in the S6a browser check.
- The Key strip always reserves `--guide-room` (88 px) on every map screen (planning, replay, Street Life).
- No component or file of the S6a screens was renamed or split.

## Checks
- `npm test`: 49 files, 557 tests pass (6 new S5d tests in `guideSteps.test.ts`). `npm run build`: passes.
- Browser (`?seed=1`, Reset guide and tips, played to month 4; `?tier=6` for the replay): every change compared with its screenshot; no console errors. Measured: no tile badge row overflows and no lines overlap at 1440×900 and 1280×800; the map and panel are at exactly the same place before and after the guide box goes away; the replay chip's centre stayed at x = 534 for all 6 steps.
- Skipped: nothing. (The "Salaries +¥X/mo" chip works without new rule code: `forecast()` before vs after the same checked move.)

## Balance (`npm run balance`, final code)
```
TIER 1 · Street boss (today's rival) · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      48.4%         48.4%  same
  moving first                   53.8%         53.8%  same
  moving second                  43.1%         43.1%  same
Fights per game                  0.818         0.818  same
Rival attacks per game           0.392         0.392  same
Player attacks per game          0.426         0.426  same
Police raids, player             0.004         0.004  same
Police raids, rival              0.004         0.004  same
Avg Net Worth, player         ¥278,879      ¥278,879  same
Avg Net Worth, rival          ¥280,006      ¥280,006  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 2 · Careful boss · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      20.6%         20.6%  same
  moving first                   32.4%         32.4%  same
  moving second                   9.1%          9.1%  same
Fights per game                  0.962         0.962  same
Rival attacks per game           0.440         0.440  same
Player attacks per game          0.522         0.522  same
Police raids, player             0.006         0.006  same
Police raids, rival              0.030         0.030  same
Avg Net Worth, player         ¥267,907      ¥267,907  same
Avg Net Worth, rival          ¥293,716      ¥293,716  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 3 · Rising boss · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      27.4%         27.4%  same
  moving first                   30.4%         30.4%  same
  moving second                  24.5%         24.5%  same
Fights per game                  1.846         1.846  same
Rival attacks per game           1.494         1.494  same
Player attacks per game          0.352         0.352  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.074         0.074  same
Avg Net Worth, player         ¥280,919      ¥280,919  same
Avg Net Worth, rival          ¥302,139      ¥302,139  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 4 · Hard boss · first mover starts with ¥10,200
Measure                         Engine    Design sim
Player wins                       7.8%          7.8%  same
  moving first                    8.5%          8.5%  same
  moving second                   7.1%          7.1%  same
Fights per game                  1.776         1.776  same
Rival attacks per game           1.320         1.320  same
Player attacks per game          0.456         0.456  same
Police raids, player             0.002         0.002  same
Police raids, rival              0.206         0.206  same
Avg Net Worth, player         ¥260,769      ¥260,769  same
Avg Net Worth, rival          ¥319,340      ¥319,340  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 5 · Veteran boss · first mover starts with ¥9,800
Measure                         Engine    Design sim
Player wins                       3.2%          3.2%  same
  moving first                    2.4%          2.4%  same
  moving second                   4.0%          4.0%  same
Fights per game                  1.008         1.008  same
Rival attacks per game           0.322         0.322  same
Player attacks per game          0.686         0.686  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.310         0.310  same
Avg Net Worth, player         ¥259,159      ¥259,159  same
Avg Net Worth, rival          ¥337,437      ¥337,437  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 6 · Oyabun · first mover starts with ¥9,800
Measure                         Engine    Design sim
Player wins                       2.4%          2.4%  same
  moving first                    2.0%          2.0%  same
  moving second                   2.8%          2.8%  same
Fights per game                  1.120         1.120  same
Rival attacks per game           0.346         0.346  same
Player attacks per game          0.774         0.774  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.262         0.262  same
Avg Net Worth, player         ¥257,549      ¥257,549  same
Avg Net Worth, rival          ¥343,450      ¥343,450  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

Every number matches the design sim.
```
