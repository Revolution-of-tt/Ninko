# Claude Code prompt — S5d: minor UI changes (paste into Claude Code, in `ninkyo-game/`)

```text
We're doing S5d: small UI changes before the big S6a change. Screens only.

Read first:
- designer-inbox/S5d/README.md and the spec designer-inbox/S5d/Ninkyo_S5d_UI_Spec_2026-12-02.md (9 changes, table in §1)
- the screenshots designer-inbox/S5d/ss1.png … ss9.png (ssN = change N)
- docs/screens.md (sections S5a–S5c) and docs/S5a_guide_spec.md (colour code, word budget)
- src/ui/guide/GuideLayer.tsx, src/ui/view/guideSteps.ts, src/ui/text/guide.ts

Hard rules:
1. Screens only. Don't change game rules, rival behaviour or anything in data/. Data stays v16.
2. Every number on screen comes from the engine (previewAction, forecast, actions.ts helpers). The UI computes no rules.
3. New wording goes in src/ui/text/ (guide.ts, or a new labels.ts with an "EDIT FREELY" header).
4. Keep the S5a colour code; colour always comes with text or an icon.
5. S6a (designer-inbox/S6a/) will later change the Fight panel, Street Report, Property tab, Month Report, map tiles, rival replay chips, guide tips and How to play. Don't rename or split those components or files. Write anything structural in docs/S5d_report.md.
6. Change 5 adds a "Got it" button to the TIMED guide steps (suspicion, defense, bigger). That changes the S5a rule "never a Next button" for these 3 steps only, and the designer has approved it. Update guideSteps.test.ts for it.

Step 1: PLAN FIRST. Before changing any code, show me:
- for each of the 9 changes: which files you'll touch and how you'll do it (one or two lines each)
- for change 1: what's causing the bad highlight box (why the rect is stale or the wrong size)
- for change 6: whether forecast() can give "Salaries +¥X/mo" for a recruit preview without new rule code (if not, say so and skip that chip)
- any risk to S6a
Then STOP and wait for my OK.

Step 2 (after my OK): build it.

Step 3: check it.
- npm test and npm run build pass.
- npm run balance gives EXACTLY the same numbers as docs/balance-targets-v16.1.json on all six tiers. Paste the output.
- Browser check with npm run dev at ?seed=1: click "Reset guide and tips" on the Title, then play to month 4. Compare each change against its screenshot: highlight box (1), Staff row (3), Fees (4), Got it on steps 8–10 (5), Recruit popover + top bar (6), a tile with NEW + RIVAL (7), the bigger step with too little cash (8), nothing moves when the guide box shows or goes away (9). Use ?tier=6 to check that the rival replay chip stays put (2). Take screenshots of the "after" state into designer-inbox/S5d/after/.

Step 4: docs + commit.
- docs/screens.md: add a section "S5d changes" (one line per change).
- docs/S5d_report.md: what changed, the Got it rule change, anything structural that S6a should know, the balance output, and anything you skipped and why.
- Also commit designer-inbox/ (it's untracked right now).
- Commit: "S5d: minor UI changes"
```
