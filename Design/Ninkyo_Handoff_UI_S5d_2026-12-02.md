# Ninkyō 任俠 — Handoff: minor UI changes (milestone S5d) before S6a
*Dec 2, 2026 · for a short design chat about small screen changes · comes BEFORE the big change S6a (Takeover + Olympic contract, Handoff v10)*

## A. Where we are
- **Game (`ninkyo-game/`, git):** **S5c** built and committed (`6ed7511`). Data **v16**, GDD **v3.3**. `npm run balance` matches `docs/balance-targets-v16.1.json` on all six tiers.
- **S6a is ready but NOT built yet** (`designer-inbox/S6a/`, prompt `Design/Ninkyo_ClaudeCode_Prompt_S6a_2026-12-01.md`, Handoff v10).
- **Order:** **S5d (this chat: minor UI) → S6a (big rule change) → Tata plays 2–3 games → final class playtest 12/9.** Keep S5d small: aim to finish it in one Claude Code session.

## B. Rules for S5d
- **Screens only.** No game rule, no rival habit, no number in `data/` changes. Data stays **v16**.
- **Proof:** after S5d, `npm run balance` must give **exactly** the same numbers as before (v16.1 targets). Same check as S5a.
- **Every number on screen comes from the data or the engine.** The UI never computes rules; use the engine helpers (`previewAction`, `earningsEstimate`, …).
- **Wording lives in the editable files:** `src/ui/text/guide.ts`, `src/ui/text/howToPlay.ts` (Tata edits them himself).
- **Keep the S5a design rules:**
  - One line, one idea (a hint is ≤ ~12 words; longer text goes in a "?" tip).
  - Every confirm shows its result ("¥12,000 → ¥8,500").
  - Colour always comes with an icon or text.
  - **Colour code:** you indigo · rival vermilion · money in green · money out red · Trust gold · Suspicion purple · fight dark red ⚔ · guide teal.
  - Words from the CLAUDE.md word list ("Attack", "Police raid", "Gang members", "Empty space"…).
- **Don't get in S6a's way.** S6a will change these screens:
  - Fight panel (Take it / Just close it)
  - Street Report (offer card)
  - Property tab (contract line)
  - Month Report (contract line)
  - Map tiles ("Taken · opens month N")
  - Rival replay chips, guide tips, How to play

  Small changes there are fine. Avoid renaming or splitting those components and files unless needed, and list anything structural in `docs/S5d_report.md` so S6a's Claude Code session can find it. The S6a prompt reads the code as it is, so it still works after S5d.

## C. Where the screen docs are
- `ninkyo-game/docs/screens.md`: every screen, with sections "S5a/S5b/S5c changes".
- `docs/S5a_guide_spec.md` + `docs/S5a_report.md`: guide, tips, colour code, word budget.
- GDD **v3.3** §21 (design-phase notes) and §23 (screen changes per version): in `Design/` (not in the claude.ai project).
- Run the game: `cd ninkyo-game && npm run dev` (`?seed=1`, `?tier=6` for playtests; "Reset guide and tips" link on the Title).

## D. How this chat should work
1. Tata lists the UI changes (screenshots welcome). Ask questions only where a change is unclear.
2. Sort them:
   - **Now (S5d):** pure screen changes.
   - **Later:** anything that needs a rule or a number. Park it for after S6a / Stage 3, with a one-line reason.
3. Write a short **S5d spec** (`Design/Ninkyo_S5d_UI_Spec_<date>.md`) and a **paste-ready Claude Code prompt** (`Design/Ninkyo_ClaudeCode_Prompt_S5d_<date>.md`), both also saved to the project. Inbox files, if needed, go in `ninkyo-game/designer-inbox/S5d/` with a README.
4. **Prompt must ask for:**
   - a plan first, then wait for Tata's OK;
   - `npm test` + `npm run build` green;
   - `npm run balance` identical to v16.1;
   - a browser check (`?seed=1`);
   - `docs/screens.md` "S5d changes" + `docs/S5d_report.md`;
   - commit "S5d: minor UI changes".
5. Then Tata pastes the **S6a** prompt as planned (Handoff v10). No change to S6a's files is needed.

## E. How Tata works (unchanged)
- Show a plan and wait for OK before multi-step work. Challenge ideas and flag risks.
- Never overwrite: make new versions.
- Claude Code prompts are paste-ready and saved in `Design/`.
- Match Tata's language (English/Thai mix). Plain and short. Keep the game simple.

## F. First message for the UI chat
```text
We're making small UI changes to Ninkyō before the big S6a change. Read claude/Ninkyo_Handoff_UI_S5d_2026-12-02.md from the project first (also skim claude/Ninkyo_Handoff_v10_2026-12-01.md for what S6a will change). My files are in the folder "Game design project 4"; the game is ninkyo-game (screens: docs/screens.md). Here are the UI changes I want: [list, screenshots welcome]. Start by confirming where we are, sort my list into "now (screens only)" and "later (needs a rule)", then show me your plan and wait for my OK.
```
