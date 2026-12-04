# Ninkyō 任俠 — S5d spec: minor UI changes (before S6a)
*Dec 2, 2026 · from Tata's playtest screenshots ss1–ss9 + recording rec10 · data stays **v16** · GDD v3.3 unchanged*

## 0. Rules (from Handoff UI S5d)
- **Screens only.** No rule, rival habit or `data/` number changes. `npm run balance` must give **exactly** the v16.1 numbers.
- Every number on screen comes from the engine/data (`previewAction`, `forecast`, …). The UI computes no rules.
- Wording goes in `src/ui/text/guide.ts` / `howToPlay.ts` so Tata can edit it.
- S5a design rules still apply: one line = one idea, every confirm shows its result, colour always comes with text or an icon, and the colour code (you indigo · rival vermilion · money in green · money out red · Trust gold · Suspicion purple · guide teal).
- **S6a will also change these screens:** Fight panel, Street Report, Property tab, Month Report, map tiles, rival replay chips, guide tips, How to play. Small changes there are fine, but don't rename or split their components. List anything structural in `docs/S5d_report.md`.

## 1. The 9 changes (all "now")
Screenshots are in `designer-inbox/S5d/ss1.png … ss9.png`.

| # | Screen | Problem | Change |
|---|---|---|---|
| 1 | Guide highlight (`GuideLayer.tsx`), ss1 | The teal highlight box is the wrong size and in the wrong place: it cuts the "Payday this month" heading, spills past the side panel, and stays in the wrong place after the panel scrolls (rec10). The arrow also covers text (ss7 hides the Bar's 👮 chip, ss8 hides "for" in "Fees for your 2 Village blocks"). | Re-measure the target on scroll (side panel + window), resize, and layout change (ResizeObserver). Same even padding on all sides, clipped to the target's scroll container. If the target is scrolled out of view, scroll it into view (or hide the box), never leave it floating. Place the arrow in empty space next to the target, not on top of a neighbour's text. |
| 2 | Rival replay chip (`RivalReplay.tsx`), ss2 ⚠S6a | The "Rival set fees to Low 1/7" chip moves left/right at every step because it follows each tile. | The chip stays in **one fixed place** (centred at the top of the map area) for the whole replay. The tile it's about is still marked by the vermilion flash. Same chip text and look. |
| 3 | Street Report "Ready to open" (`StreetReport.tsx`), ss3 ⚠S6a | The Staff button floats in the middle and its result chips sit under it out of line. | One row: label left ("Bar on B5 (needs 2)") and **Staff** button right-aligned. Result chips on a line below, left-aligned with the label. Do this for every row in the box. |
| 4 | Fees tab (`FeesTab.tsx`), ss4 | The text on each card wraps ("Trust +1 /block/mo" goes onto 2 lines). There are 3 coloured chips under Low and High but none under Mid, so it's unclear which card they belong to, and three colours at once is confusing. | Each card has 2 short lines: name ("Low") and "¥250/block · Trust +1". **One result line under all three cards** for the hovered card (or the chosen one if nothing is hovered): `Income −¥300/mo · Cash ¥5,954 → ¥5,654 · Trust +2/mo`. Each number has a word in front of it; colour is kept as a second cue. The current choice shows "No change". |
| 5 | Guide step `defense`, ss5 | Points at "6/9 · 3 free" (it can't be clicked) and the step stays until the month ends, with nothing for the player to do. | Explain-only steps get a **Got it** button: `suspicion`, `defense`, `bigger` (the TIMED steps). Got it completes the step (store it with the guide progress so it doesn't come back). They still also complete on their timers. **This changes the S5a rule "never a Next button" for these 3 steps only**; record it in `S5d_report.md`. |
| 6 | Recruit popover (`RecruitPopover.tsx`), ss6 | "¥7,984 → ¥7,584" and "3 → 4 free" have no words. A ghost "4 free" also shows under "3 free" in the top bar. | Labelled chips: `Cash ¥7,984 → ¥7,584` · `Free gang members 3 → 4` · `Salaries +¥400/mo` (from `forecast` before vs after; skip this chip if the engine can't give it without new rule code). Remove the ghost text from the top bar (or, if it is meant as a preview, show it on the same line as "3 → 4 free" so nothing overlaps). Use the same labels in Gang tab Recruit / Dismiss. |
| 7 | Map tile (`TownMap.tsx` / `tileView.ts`), ss7 ⚠S6a | When a tile has 2 badges (NEW + RIVAL), they push the title down so "Empty space" overlaps "No guard needed". | Fixed-height badge row; title on one line with "…" if too long; lines never overlap, at any tile width the game supports. Leave space for S6a's line "Taken · opens month N". |
| 8 | Guide step `bigger`, ss8 | Highlights Entertainment venue and the Buy button even when you can't afford it (¥2,340 vs ¥9,761). | If the player can't afford the suggested business (use the engine's cost, the same number as "Not enough cash: this costs …"), show a new line `biggerSave` ("Save up: an Entertainment venue costs ¥9,761.") with **Got it**, and highlight the row only (not the Buy button). If they can afford it, keep the current text. |
| 9 | Guide box (`GuideLayer.tsx`), ss9 | When the guide box appears or goes away, the map and panel move. | The guide box floats over the screen in space that's always kept for it (the same layout whether or not it shows). Nothing moves when it appears or goes away. |

⚠S6a = a screen S6a also changes: keep the change small and don't rename the component.

## 2. Wording (add to `guide.ts`, Tata edits)
- `steps.biggerSave: (n) => \`Save up: an ${n.biggerBusiness} costs ${n.biggerCost}.\`` (add `biggerCost` to GuideNumbers from the engine)
- Fee result labels and recruit chip labels: put them in `guide.ts` too, or in a new small `src/ui/text/labels.ts` with the same "EDIT FREELY" header.

## 3. Later (parked)
- Nothing from this list. (If the engine can't give the recruit "Salaries +¥X/mo" without new code, park that one chip.)

## 4. Done when
- All 9 items fixed and checked in the browser (`?seed=1`; reset guide on the Title; play to month 4 for steps 8–10; `?tier=6` for a long rival replay).
- `npm test` + `npm run build` pass; `npm run balance` identical to v16.1 (all six tiers).
- `docs/screens.md` has a new "S5d changes" section; `docs/S5d_report.md` lists the changes, the Got it rule change, and anything structural for S6a.
- Commit: "S5d: minor UI changes".
